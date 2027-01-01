// Viết và chấm C++ ngay trong trình duyệt, dùng chung cho mọi bài.
import { h, codeBlock, fmt } from './dom.js';
import { same, firstDiff } from './compare.js';
import { compile, run, readErrors, readWarnings, explainCrash, progress } from './runner.js';

const remark = (t, bad) => h('p', { class: 'remark' + (bad ? ' bad' : '') }, t);
const SLOW = 'Đếm xem code làm bao nhiêu bước với n này, và có vòng lặp nào không dừng không.';
const OVERFLOW = 'Có một phép tính vượt quá sức chứa của kiểu int. Xem lại các biến chứa tổng và đáp án.';

/** quiet: dùng cho thử thách, chỉ báo test sai mà không nói nguyên nhân. Giá trị là tên gọi code ban đầu, ví dụ 'Code sai'. */
/** Ô viết code, chạy thử và chấm theo subtask. onFull(foot) được gọi khi đạt 100 điểm. Trả về foot, chỗ để đặt nút đi tiếp. */
export function mountJudge(box, { problem, tips, code, save, onFull, extra, goTo, quiet }) {
  const { makeTests, subtasks, sample, starter, solution, size, describe, slowHint = SLOW, overflowHint = OVERFLOW, selfRead, revisit, recheck } = problem;
  let warns = [], busy = false, tries = 0, hint = 0, ed;
  const host = h('div', { class: 'editor' }), out = h('div', { class: 'result', 'aria-live': 'polite' }), foot = h('div');
  const mine = h('textarea', { id: 'own', rows: Math.min(8, Math.max(2, sample.stdin.trim().split('\n').length)), spellcheck: 'false' }); mine.value = sample.stdin.trim();
  const bRun = h('button', { type: 'button', class: 'quiet', onclick: () => job(tryRun) }, 'Chạy với input này'), bJudge = h('button', { type: 'button', onclick: () => job(judge) }, 'Nộp bài');
  const load = h('div', { class: 'load', hidden: true }, h('p', {}), h('progress', { max: 1, value: 0, 'aria-label': 'Tiến độ tải trình biên dịch' }));
  progress.listener = v => { load.hidden = false; load.firstChild.textContent = `Đang chuẩn bị trình biên dịch C++: ${Math.round(v * 100)}%. Chỉ phải tải một lần.`; load.lastChild.value = v; };
  async function job(fn) {
    if (busy) return; busy = true; bRun.disabled = bJudge.disabled = true; out.replaceChildren(h('p', {}, 'Đang biên dịch…'));
    try { await fn(); } catch (e) { out.replaceChildren(h('p', { class: 'err' }, 'Có lỗi ngoài dự kiến: ' + e.message)); }
    busy = false; bRun.disabled = bJudge.disabled = false; load.hidden = true;
  }
  async function build() {
    const r = await compile(ed.get()); load.hidden = true;
    warns = readWarnings(r.log || '');
    if (r.ok) return r.wasm;
    if (r.internal) { out.replaceChildren(remark('Chưa tải được trình biên dịch.', true), h('p', {}, 'Kiểm tra mạng rồi bấm lại. Nếu bạn mở trang bằng cách bấm đúp vào file, hãy mở qua GitHub Pages hoặc một máy chủ cục bộ.'), h('p', { class: 'raw' }, r.internal)); return null; }
    const es = readErrors(r.log);
    out.replaceChildren(remark('Code chưa biên dịch được.', true), h('ul', { class: 'plain' }, es.map(e => h('li', {}, h('strong', {}, `Dòng ${e.line}. `), e.text, h('span', { class: 'raw' }, e.raw)))), es.length ? '' : h('pre', {}, r.log.slice(0, 1500)));
    return null;
  }
  const warnBox = () => (warns.length && !quiet ? h('div', { class: 'warns' }, h('p', {}, h('strong', {}, 'Code chạy được, nhưng có chỗ đáng ngờ:')), h('ul', { class: 'plain' }, warns.map(w => h('li', {}, h('strong', {}, `Dòng ${w.line}. `), w.text)))) : '');
  async function tryRun() { await tryInput(); if (warns.length && !quiet && !out.querySelector('.raw')) out.append(warnBox()); }
  async function tryInput() {
    warns = [];
    const m = await build(); if (!m) return;
    const r = await run(m, mine.value + '\n');
    if (r.status === 'tle') return out.replaceChildren(remark('Chạy quá 3 giây nên đã dừng.', true), h('p', {}, 'Kiểm tra xem có vòng lặp nào không bao giờ kết thúc không.'));
    if (r.status === 're') return out.replaceChildren(remark('Chương trình dừng giữa chừng.', true), quiet ? '' : h('p', {}, explainCrash(r)));
    out.replaceChildren(h('p', {}, `Chương trình in ra, sau ${Math.round(r.ms)} mili giây:`), h('pre', {}, r.stdout.slice(0, 2000) || '(không in gì)'),
      mine.value.trim() === sample.stdin.trim() ? h('div', {}, same(r.stdout, sample.want) ? h('p', {}, 'Khớp với ví dụ. Nộp thử xem.') : sample.want.includes('\n') ? [h('p', {}, 'Ví dụ này cần in ra:'), h('pre', {}, sample.want)] : h('p', {}, `Ví dụ này cần in ra ${sample.want}.`)) : '');
  }
  async function judge() {
    warns = []; const src = ed.get(), m = await build(); if (!m) return; tries++;
    out.replaceChildren(h('p', {}, 'Đang chấm…'));
    await new Promise(r => setTimeout(r, 30));
    const tests = makeTests(), marks = tests.map(() => null); let bad = null;
    const table = h('table', { class: 'marks' }), draw = () => table.replaceChildren(h('thead', {}, h('tr', {}, h('th', {}, 'Subtask'), h('th', {}, 'Các test'), h('th', {}, 'Điểm'))), h('tbody', {}, subtasks.map((s, k) => {
      const ms = marks.filter((_, i) => tests[i].sub === k), full = ms.every(x => x === 'ok');
      return h('tr', {}, h('td', {}, s.text), h('td', {}, ms.map(x => h('span', { class: 'mark ' + (x === 'skip' ? 'pass-over' : x || 'wait') }, { ok: 'Đúng', wa: 'Sai', tle: 'Quá giờ', re: 'Lỗi', skip: 'Bỏ qua' }[x] || '…'))), h('td', {}, ms.includes(null) ? '…' : `${full ? s.points : 0}/${s.points}`));
    })));
    draw(); out.replaceChildren(table);
    for (let i = 0; i < tests.length; i++) {
      if (tests.some((t, j) => j < i && t.sub === tests[i].sub && marks[j] !== 'ok')) { marks[i] = 'skip'; draw(); continue; }
      const r = await run(m, tests[i].stdin);
      marks[i] = r.status !== 'ok' ? r.status : same(r.stdout, tests[i].want) ? 'ok' : 'wa';
      if (marks[i] !== 'ok' && !bad) bad = { i, r };
      draw();
    }
    const score = subtasks.reduce((s, x, k) => s + (marks.every((m, i) => tests[i].sub !== k || m === 'ok') ? x.points : 0), 0);
    out.prepend(remark(score === 100 ? '100 điểm. Trọn vẹn!' : `${score} điểm.`, score < 60));
    if (score === 100) {
      onFull(foot);
      // Tràn số có dấu là hành vi không xác định: ở đây có thể vẫn đúng nhờ trình biên dịch, sang nơi khác lại sai.
      if (recheck === undefined) return;
      const o = await compile(src, { overflow: true });
      if (o.ok && (await run(o.wasm, tests[recheck].stdin, 6000)).status === 're') out.append(h('div', { class: 'warns' }, h('p', {}, h('strong', {}, 'Đúng ở đây, nhưng code có chỗ tràn số. '), `${describe(tests[recheck])}: ${overflowHint} Trình biên dịch của trang này tình cờ vẫn cho kết quả đúng. Nộp ở trang khác, code có thể sai hoặc chạy mãi không dừng.`)));
      return;
    }
    // chẩn đoán lỗi đầu tiên
    out.append(warnBox());
    const say = h('div', { class: 'diag' }, h('h3', {}, 'Vấn đề đầu tiên')); out.append(say);
    const t = tests[bad.i];
    if (bad.r.status === 'tle') say.append(h('p', {}, `${size ? `Với n = ${fmt(size(t))}` : describe(t)}, code chạy quá 3 giây. ${quiet ? '' : slowHint}`));
    else if (bad.r.status === 're') say.append(h('p', {}, quiet ? `${describe(t)}: chương trình dừng giữa chừng.` : explainCrash(bad.r)));
    else {
      const d = firstDiff(bad.r.stdout, t.want), cut = s => (s.length > 60 ? s.slice(0, 60) + '…' : s);
      if (d.layout) say.append(h('p', {}, `${describe(t)}: các giá trị in ra đều đúng, nhưng sai chỗ xuống dòng hoặc dấu cách. ${t.want.includes('\n') ? `Output cần đúng ${t.want.split('\n').length} dòng.` : ''}`));
      else if (d.want === undefined) say.append(h('p', {}, `${describe(t)}: output chỉ có ${d.line - 1} dòng, code in thừa dòng "${cut(d.got)}".`));
      else say.append(h('p', {}, `${describe(t)}: ${d.many ? `ở dòng ${d.line} của output, ` : ''}cần ${/^-?\d+$/.test(d.want) ? fmt(d.want) : cut(d.want)}, code in ra ${d.got === undefined ? 'không gì cả' : cut(d.got) || 'một dòng trống'}.`));
      const o = d.layout || quiet ? {} : await compile(src, { overflow: true });
      if (o.ok) { const r2 = await run(o.wasm, t.stdin, 6000); 
        // cin đọc số quá lớn vào int thì ra 2147483647, bản dò không thấy.
        const big = (t.stdin.match(/\d{10,}/g) || []).find(x => Number(x) > 2147483647);
        if (r2.status === 're') say.append(h('p', {}, h('strong', {}, 'Tràn số. '), overflowHint));
        else if (big) say.append(h('p', {}, h('strong', {}, 'Kiểm tra biến đọc input. '), `Test này có số ${fmt(big)}, lớn hơn giới hạn của int. Nếu bạn đọc nó vào biến int thì giá trị đã sai ngay từ đầu.`)); }
    }
    if (revisit && goTo && score === revisit.score) say.append(h('div', { class: 'row' }, h('button', { type: 'button', class: 'second', onclick: () => goTo(revisit.gate - 1) }, revisit.text)));
    if (tries >= 2 && !sol.isConnected) foot.prepend(sol);
  }
  const hintBox = h('ol', { class: 'hints' }), bHint = h('button', { type: 'button', class: 'quiet', onclick: () => { hintBox.append(h('li', {}, tips[hint++])); if (hint >= tips.length) bHint.remove(); } }, 'Gợi ý');
  const sol = h('details', { class: 'sol' }, h('summary', {}, 'Xem lời giải mẫu'), h('p', {}, 'Đọc cho hiểu, đóng lại, rồi tự viết. Chép lại thì mai sẽ quên.'), h('div', { class: 'board' }, codeBlock(solution)));
  const reset = h('button', { type: 'button', class: 'quiet', onclick: () => { if (confirm(quiet ? `Thay code hiện tại bằng ${quiet.toLowerCase()} ban đầu?` : 'Thay code hiện tại bằng khung ban đầu?')) ed.set(starter); } }, quiet ? 'Về code ban đầu' : 'Về khung ban đầu');
  box.append(h('p', {}, (quiet ? `${quiet} đã có sẵn trong ô dưới đây. Sửa rồi nộp. ` : selfRead ? 'Lần này bạn tự viết cả phần đọc input. ' : 'Phần đọc input đã viết sẵn. ') + 'Lần bấm chạy đầu tiên sẽ tải trình biên dịch C++, khoảng 27 MB, nên dùng Wi-Fi. Các lần sau dùng lại bản đã lưu.'),
    quiet ? '' : h('details', {}, h('summary', {}, 'Xem lại đề'), document.getElementById('de').cloneNode(true)), extra || '', host,
    h('div', { class: 'row' }, bJudge, bHint, reset), hintBox,
    h('div', { class: 'own' }, h('label', { for: 'own' }, 'Input để chạy thử'), mine, bRun), load, out, foot);
  box.querySelector('.statement')?.removeAttribute('id');
  import('../vendor/editor.js').then(m => { ed = m.createEditor(host, code || starter, c => save(c)); })
    .catch(() => { const t = h('textarea', { rows: 20, class: 'plain-ed', 'aria-label': 'Ô viết code C++' }); t.value = code || starter; t.oninput = () => save(t.value); host.append(t); ed = { get: () => t.value, set: s => { t.value = s; save(s); } }; });
  return foot;
}
