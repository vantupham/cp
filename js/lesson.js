import { h, codeBlock, fmt, calm } from './dom.js';
import * as store from './store.js';
import { mountBreak } from './break.js';
import { miniLevel } from './data/levels.js';
import { solve, makeTests, subtasks, sample, starter, solution, scopeCode } from './data/problem.js';
import { compile, run, readErrors, explainCrash, progress } from './runner.js';

const root = document.getElementById('lesson');
const titles = ['Hiểu đề', 'Đọc giới hạn', 'Chọn hướng', 'Viết code', 'Nhìn lại'];
const builders = [gate1, gate2, gate3, gate4, gate5];
const bodies = [];

function draw() {
  root.replaceChildren();
  titles.forEach((t, i) => {
    const body = bodies[i] = h('div', { class: 'gate-body' });
    root.append(h('section', { class: 'gate', id: `cua-${i + 1}` }, h('h2', { tabindex: '-1' }, h('span', { class: 'num' }, `Cửa ${i + 1}`), ' ' + t), body));
    fill(i);
  });
}
function fill(i) {
  const open = store.get().gate > i, sec = bodies[i].parentElement;
  sec.classList.toggle('locked', !open);
  bodies[i].replaceChildren();
  if (open) builders[i](bodies[i]);
  else bodies[i].append(h('p', {}, `Mở sau khi bạn qua cửa ${i}.`),
    i === 3 && h('button', { type: 'button', class: 'quiet', onclick: () => { store.set({ gate: 4 }); [1, 2, 3].forEach(fill); go(3); } }, 'Mình biết hướng giải rồi, cho viết code luôn'));
}
function go(i) { const s = bodies[i].parentElement; s.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); s.querySelector('h2').focus({ preventScroll: true }); }
function pass(i, box) { // qua cửa i (đếm từ 0)
  if (store.get().gate < i + 2) { store.set({ gate: i + 2 }); fill(i + 1); }
  if (!box.querySelector('.next')) box.append(h('button', { type: 'button', class: 'second next', onclick: () => go(i + 1) }, `Sang cửa ${i + 2}: ${titles[i + 1]}`));
}
const remark = (t, bad) => h('p', { class: 'remark' + (bad ? ' bad' : '') }, t);

/** Câu hỏi chọn một. options: [nhãn, đúng?, lời giải thích] */
function choice(q, options, done) {
  const say = h('div', { 'aria-live': 'polite' });
  const btns = options.map(([label, ok, why]) => h('button', { type: 'button', class: 'opt', onclick: e => {
    btns.forEach(b => b.removeAttribute('aria-pressed')); e.currentTarget.setAttribute('aria-pressed', 'true');
    say.replaceChildren(remark(ok ? 'Đúng.' : 'Chưa phải.', !ok), h('p', {}, why));
    if (ok) { btns.forEach(b => (b.disabled = true)); done && done(); }
  } }, label));
  return h('div', { class: 'choice' }, h('p', { class: 'q' }, q), h('div', { class: 'opts' }, btns), say);
}

// Cửa 1: tìm tay mọi đoạn có tổng bằng K
function gate1(box) {
  const a = [1, -1, 1, 1], K = 1, total = solve(a, K), found = new Set();
  let start = null;
  const say = h('div', { 'aria-live': 'polite' }), list = h('ul', { class: 'found' }), foot = h('div');
  const cells = a.map((x, i) => h('button', { type: 'button', class: 'cell', 'aria-label': `Vị trí ${i + 1}, giá trị ${x}`, onclick: () => pick(i) }, String(x)));
  const paint = (l, r, cls) => cells.forEach((c, i) => { c.className = 'cell' + (l != null && i >= l && i <= r ? ' ' + cls : ''); });
  function pick(i) {
    if (start === null) { start = i; paint(i, i, 'sel'); say.replaceChildren(h('p', {}, 'Giờ chọn ô cuối của đoạn. Bấm lại chính ô này nếu đoạn chỉ có một số.')); return; }
    const l = Math.min(start, i), r = Math.max(start, i), seg = a.slice(l, r + 1), sum = seg.reduce((x, y) => x + y, 0), key = `${l}-${r}`;
    start = null; paint(l, r, sum === K ? 'good' : 'bad');
    const where = l === r ? `vị trí ${l + 1}` : `vị trí ${l + 1} đến ${r + 1}`;
    if (sum !== K) return say.replaceChildren(h('p', {}, `Đoạn ${where} có tổng ${sum}, không phải ${K}.`));
    if (found.has(key)) return say.replaceChildren(h('p', {}, 'Đoạn này bạn đã tìm được rồi.'));
    found.add(key); list.append(h('li', {}, `[${seg.join(', ')}] ở ${where}`));
    say.replaceChildren(h('p', {}, `Tìm được ${found.size} trên ${total} đoạn.`));
    if (found.size === total) {
      say.replaceChildren(remark(`Đủ ${total} đoạn!`));
      foot.replaceChildren(h('p', {}, 'Để ý hai điều: đoạn chỉ có một số cũng tính, và đoạn dài hơn vẫn có thể có tổng nhỏ hơn vì dãy có số âm. Điều thứ hai sẽ quan trọng ở cửa 3.'));
      pass(0, foot);
    }
  }
  box.append(h('p', {}, `Với dãy này và K = ${K}, có ${total} đoạn con thỏa mãn. Bấm vào ô đầu rồi ô cuối để chọn một đoạn. Tìm cho đủ.`), h('div', { class: 'cells' }, cells), say, list, foot);
  if (store.get().gate > 1) pass(0, foot);
}

// Cửa 2: đường đua độ phức tạp
const SPEED = 1e8;
const algos = [['O(n³)', n => n ** 3 / 6], ['O(n²)', n => n * n / 2], ['O(n log n)', n => n * Math.log2(n)], ['O(n)', n => n]];
function dur(ops) {
  const s = ops / SPEED;
  if (s < 0.001) return 'dưới 1 mili giây'; if (s < 1) return `${Math.round(s * 1000)} mili giây`;
  if (s < 90) return `${s < 10 ? s.toFixed(1).replace('.', ',') : Math.round(s)} giây`; if (s < 5400) return `${Math.round(s / 60)} phút`;
  if (s < 172800) return `${Math.round(s / 3600)} giờ`; if (s < 86400 * 700) return `${Math.round(s / 86400)} ngày`; return `${fmt(Math.round(s / 31536000))} năm`;
}
function gate2(box) {
  const rows = algos.map(([name]) => { const bar = h('span', { class: 'fill' }), val = h('span', { class: 'val' }); return { bar, val, el: h('div', { class: 'lane' }, h('span', { class: 'name' }, name), h('span', { class: 'track' }, bar), val) }; });
  const out = h('output', {}), range = h('input', { type: 'range', id: 'n', min: 1, max: 5.30103, step: 'any', value: 2, oninput: upd });
  function upd() {
    let n = 10 ** +range.value; n = n > 199000 ? 200000 : n < 100 ? Math.round(n) : Number(n.toPrecision(2)); out.textContent = `n = ${fmt(n)}`; range.setAttribute('aria-valuetext', out.textContent);
    rows.forEach((r, i) => { const s = algos[i][1](n) / SPEED; r.bar.style.width = Math.min(100, s / 3 * 100) + '%'; r.el.classList.toggle('late', s > 3); r.val.textContent = dur(algos[i][1](n)) + (s > 3 ? ', quá giờ' : ''); });
  }
  upd();
  const foot = h('div'); let ok = 0; const one = () => { if (++ok === 2) pass(1, foot); };
  box.append(h('p', {}, 'Ước lượng thô: máy làm khoảng 100 triệu bước đơn giản mỗi giây. Kéo n từ 10 lên 200.000 và xem ai trụ được trong 3 giây.'),
    h('div', { class: 'race' }, h('label', { for: 'n' }, 'Độ dài dãy ', out), range, rows.map(r => r.el)),
    choice('n lên tới 200.000. Cách duyệt mọi cặp đầu và cuối, O(n²), có kịp không?', [
      ['Kịp, vì chỉ có hai vòng lặp', false, 'Kéo n lên hết cỡ và nhìn làn O(n²): khoảng 20 tỷ bước.'],
      ['Không, cần cỡ O(n log n) trở xuống', true, 'O(n²) cần khoảng 20 tỷ bước, tức vài phút. Nhưng nó vẫn ăn được các subtask có n nhỏ, nên đừng vứt đi khi thi thật.'],
      ['Không cách nào kịp', false, 'Nhìn hai làn dưới cùng: chúng xong rất nhanh.']], one),
    choice('Đáp án lớn nhất có thể là bao nhiêu, và nên lưu bằng kiểu gì?', [
      ['Tối đa 200.000, dùng int', false, 'Đó là số phần tử. Số đoạn con nhiều hơn thế rất nhiều.'],
      ['Khoảng 20 tỷ, dùng long long', true, 'Dãy toàn số 0 với K = 0 thì mọi đoạn đều đúng: n(n + 1)/2, khoảng 20 tỷ. int chỉ chứa được khoảng 2,1 tỷ.'],
      ['Khoảng 20 tỷ, int vẫn đủ', false, 'int chỉ chứa được khoảng 2,1 tỷ.']], one), foot);
  if (store.get().gate > 2) pass(1, foot);
}

// Cửa 3: chọn hướng, rồi xem thuật toán chạy
function gate3(box) {
  const foot = h('div');
  const reveal = scroll => {
    if (foot.childNodes.length) return;
    const lab = h('div');
    foot.append(h('h3', {}, 'Vì sao trừ là đủ'),
      h('p', {}, 'Gọi P[i] là tổng của i số đầu. Tổng đoạn từ l + 1 đến r là P[r] − P[l]. Muốn nó bằng K thì cần P[l] = P[r] − K. Vậy khi đi tới r, chỉ cần biết trước đó có bao nhiêu tiền tố mang giá trị P[r] − K. Biến cnt ghi lại đúng con số ấy.'),
      h('h3', {}, 'Xem từng bước'), lab);
    scope(lab); const end = h('div'); foot.append(end); pass(2, end);
  };
  box.append(choice('Bạn chọn hướng nào để được trọn điểm?', [
    ['Hai con trỏ: tổng lớn quá thì bỏ bớt bên trái', false, 'Thử dãy 1, −1, 1 với K = 1. Hai con trỏ đếm được 2, đáp án là 3. Cách này cần tổng tăng khi thêm số, mà số âm phá vỡ điều đó. Nó chỉ đúng ở subtask toàn số dương.'],
    ['Duyệt mọi đoạn, cộng dồn', false, 'Luôn đúng, nhưng quá chậm khi n = 200.000. Theo cửa 2, cách này được 60 trên 100 điểm.'],
    ['Sắp xếp dãy rồi tìm nhị phân', false, 'Sắp xếp làm mất thứ tự, mà đoạn con phải gồm các số đứng liền nhau trong dãy gốc.'],
    ['Tổng tiền tố, đếm bằng map', true, 'Mỗi số chỉ xử lý một lần, mỗi lần tra map tốn O(log n). Tổng cộng O(n log n).']], reveal), foot);
  if (store.get().gate > 3) reveal();
}

function scope(box) {
  const input = h('input', { type: 'text', id: 'sc-a', autocomplete: 'off' }), kIn = h('input', { type: 'text', id: 'sc-k', autocomplete: 'off' });
  input.value = '1 -1 1 1'; kIn.value = '1';
  const err = h('p', { class: 'err', role: 'alert' }), code = codeBlock(scopeCode, 'Code đang chạy'), view = h('div', { class: 'scope-view' }), ask = h('div', { class: 'ask', 'aria-live': 'polite' });
  let a, K, i, phase, sum, ans, cnt, P;
  function start() {
    const v = input.value.replace(/[−–]/g, '-').trim().split(/[\s,;]+/).filter(Boolean), k = kIn.value.replace(/[−–]/g, '-').trim();
    if (!v.length || v.length > 8 || ![...v, k].every(x => /^-?\d{1,3}$/.test(x))) { err.textContent = 'Nhập 1 đến 8 số nguyên, mỗi số tối đa 3 chữ số, và một số K.'; return; }
    err.textContent = ''; a = v.map(Number); K = +k; i = 0; phase = 0; sum = 0; ans = 0; cnt = new Map([[0, 1]]); P = [0]; show();
  }
  const LINE = [1, 4, 5, 6, 7]; // dòng được tô cho từng pha
  function show(msg) {
    const end = i >= a.length;
    [...code.children].forEach((li, j) => li.classList.toggle('hot', !end && j === LINE[phase]));
    const need = sum - K;
    view.replaceChildren(
      h('div', { class: 'cells still' }, a.map((x, j) => h('span', { class: 'cell' + (j === i && phase > 0 ? ' sel' : j < i || end ? ' past' : '') }, String(x)))),
      h('dl', { class: 'vars' }, [['sum', sum], ['sum − K', phase >= 2 ? need : '…'], ['ans', ans]].map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, String(v))))),
      h('div', { class: 'map' }, h('p', {}, 'cnt: giá trị tiền tố và số lần đã gặp'), h('div', { class: 'cards' }, [...cnt].sort((x, y) => x[0] - y[0]).map(([k, v]) => h('span', { class: 'kv' + (phase >= 2 && !end && k === need ? ' hit' : '') }, h('b', {}, String(k)), ` × ${v}`)))));
    ask.replaceChildren();
    if (msg) ask.append(msg);
    if (end) return ask.append(remark(`Xong. Có ${ans} đoạn có tổng ${K}.`), h('p', {}, 'Đổi dãy hoặc K ở trên rồi chạy lại để kiểm tra dự đoán của bạn.'));
    const step = t => h('button', { type: 'button', class: 'second', onclick: next }, t);
    if (phase === 0) ask.append(h('p', {}, i ? 'Đọc số tiếp theo.' : 'cnt đã có sẵn 0 × 1: tiền tố rỗng, chưa lấy số nào.'), step(`Cộng ${a[i]} vào sum`));
    if (phase === 1) ask.append(h('p', {}, `sum giờ là ${sum}. Cần tìm trong cnt giá trị sum − K.`), step('Tính sum − K'));
    if (phase === 2) {
      const c = cnt.get(need) || 0, max = Math.max(3, c);
      ask.append(h('p', { class: 'q' }, `Đoán trước: ${need} đã xuất hiện mấy lần trong cnt?`), h('div', { class: 'opts' }, Array.from({ length: max + 1 }, (_, g) => h('button', { type: 'button', class: 'opt', onclick: () => { next(null, g === c ? h('p', {}, `Đúng, ${c} lần.`) : h('p', {}, `Không phải ${g}. Nhìn thẻ ${need} trong cnt: ${c ? c + ' lần' : 'chưa có thẻ nào, tức 0 lần'}.`)); } }, String(g)))));
    }
    if (phase === 3) ask.append(step(`Cộng ${cnt.get(need) || 0} vào ans`));
    if (phase === 4) ask.append(h('p', {}, `Ghi lại tiền tố vừa gặp để các số sau dùng.`), step(`Thêm ${sum} vào cnt`));
  }
  function next(_, msg) {
    if (phase === 0) sum += a[i];
    if (phase === 3) ans += cnt.get(sum - K) || 0;
    if (phase === 4) { cnt.set(sum, (cnt.get(sum) || 0) + 1); i++; phase = 0; } else phase++;
    show(msg); const b = ask.querySelector('button'); b && b.focus({ preventScroll: true });
  }
  box.append(h('form', { class: 'fields', novalidate: true, onsubmit: e => { e.preventDefault(); start(); } },
    h('div', { class: 'field' }, h('label', { for: 'sc-a' }, 'Dãy số'), input), h('div', { class: 'field small' }, h('label', { for: 'sc-k' }, 'Số K'), kIn), h('button', { type: 'submit' }, 'Chạy lại từ đầu')), err,
    h('div', { class: 'scope' }, h('div', { class: 'board' }, code), h('div', {}, view, ask)));
  start();
}

// Cửa 4: viết và chấm C++
function gate4(box) {
  let busy = false, tries = 0, hint = 0, ed;
  const host = h('div', { class: 'editor' }), out = h('div', { class: 'result', 'aria-live': 'polite' }), foot = h('div');
  const mine = h('textarea', { id: 'own', rows: 2, spellcheck: 'false' }); mine.value = sample.stdin.trim();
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
    if (r.ok) return r.module;
    if (r.internal) { out.replaceChildren(remark('Chưa tải được trình biên dịch.', true), h('p', {}, 'Kiểm tra mạng rồi bấm lại. Nếu bạn mở trang bằng cách bấm đúp vào file, hãy mở qua GitHub Pages hoặc một máy chủ cục bộ.'), h('p', { class: 'raw' }, r.internal)); return null; }
    const es = readErrors(r.log);
    out.replaceChildren(remark('Code chưa biên dịch được.', true), h('ul', { class: 'plain' }, es.map(e => h('li', {}, h('strong', {}, `Dòng ${e.line}. `), e.text, h('span', { class: 'raw' }, e.raw)))), es.length ? '' : h('pre', {}, r.log.slice(0, 1500)));
    return null;
  }
  async function tryRun() {
    const m = await build(); if (!m) return;
    const r = await run(m, mine.value + '\n');
    if (r.status === 'tle') return out.replaceChildren(remark('Chạy quá 3 giây nên đã dừng.', true), h('p', {}, 'Kiểm tra xem có vòng lặp nào không bao giờ kết thúc không.'));
    if (r.status === 're') return out.replaceChildren(remark('Chương trình dừng giữa chừng.', true), h('p', {}, explainCrash(r)));
    out.replaceChildren(h('p', {}, `Chương trình in ra, sau ${Math.round(r.ms)} mili giây:`), h('pre', {}, r.stdout.slice(0, 2000) || '(không in gì)'),
      mine.value.trim() === sample.stdin.trim() ? h('p', {}, r.stdout.trim() === sample.want ? 'Khớp với ví dụ. Nộp thử xem.' : `Ví dụ này cần in ra ${sample.want}.`) : '');
  }
  async function judge() {
    const src = ed.get(), m = await build(); if (!m) return; tries++;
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
      marks[i] = r.status !== 'ok' ? r.status : r.stdout.trim() === tests[i].want ? 'ok' : 'wa';
      if (marks[i] !== 'ok' && !bad) bad = { i, r };
      draw();
    }
    const score = subtasks.reduce((s, x, k) => s + (marks.every((m, i) => tests[i].sub !== k || m === 'ok') ? x.points : 0), 0);
    out.prepend(remark(score === 100 ? '100 điểm. Trọn vẹn!' : `${score} điểm.`, score < 60));
    if (score === 100) { pass(3, foot); return; }
    // chẩn đoán lỗi đầu tiên
    const say = h('div', { class: 'diag' }, h('h3', {}, 'Vấn đề đầu tiên')); out.append(say);
    const t = tests[bad.i], small = t.a.length <= 10;
    if (bad.r.status === 'tle') say.append(h('p', {}, `Với n = ${fmt(t.a.length)}, code chạy quá 3 giây. Quay lại làn đua ở cửa 2: thuật toán của bạn đang ở làn nào?`));
    else if (bad.r.status === 're') say.append(h('p', {}, explainCrash(bad.r)));
    else {
      say.append(h('p', {}, small ? `Dãy ${t.a.join(', ')} với K = ${t.K}: cần ${t.want}, code in ra ${bad.r.stdout.trim().slice(0, 60) || 'không gì cả'}.` : `Dãy ${fmt(t.a.length)} số, K = ${fmt(t.K)}: cần ${fmt(t.want)}, code in ra ${bad.r.stdout.trim().slice(0, 60) || 'không gì cả'}.`));
      const o = await compile(src, { overflow: true });
      if (o.ok) { const r2 = await run(o.module, t.stdin, 6000); if (r2.status === 're') say.append(h('p', {}, h('strong', {}, 'Tràn số. '), 'Có một phép tính vượt quá sức chứa của kiểu int. Xem lại các biến chứa tổng và đáp án.')); }
    }
    if (tries >= 2 && !sol.isConnected) foot.prepend(sol);
  }
  const tips = ['Bắt đầu với map<long long, int> cnt; và cnt[0] = 1;', 'Trong vòng lặp, làm theo thứ tự: cộng vào sum, tra sum − K, rồi mới ghi sum vào cnt.', 'Tra bằng cnt.find(sum - K). Viết cnt[sum - K] cũng ra đúng nhưng tạo thêm phần tử thừa trong map.'];
  const hintBox = h('ol', { class: 'hints' }), bHint = h('button', { type: 'button', class: 'quiet', onclick: () => { hintBox.append(h('li', {}, tips[hint++])); if (hint >= tips.length) bHint.remove(); } }, 'Gợi ý');
  const sol = h('details', { class: 'sol' }, h('summary', {}, 'Xem lời giải mẫu'), h('p', {}, 'Đọc cho hiểu, đóng lại, rồi tự viết. Chép lại thì mai sẽ quên.'), h('div', { class: 'board' }, codeBlock(solution)));
  const reset = h('button', { type: 'button', class: 'quiet', onclick: () => { if (confirm('Thay code hiện tại bằng khung ban đầu?')) ed.set(starter); } }, 'Về khung ban đầu');
  box.append(h('p', {}, 'Phần đọc input đã viết sẵn. Lần bấm chạy đầu tiên sẽ tải trình biên dịch C++, khoảng 27 MB, nên dùng Wi-Fi. Các lần sau dùng lại bản đã lưu.'),
    h('details', {}, h('summary', {}, 'Xem lại đề'), document.getElementById('de').cloneNode(true)), host,
    h('div', { class: 'row' }, bJudge, bHint, reset), hintBox,
    h('div', { class: 'own' }, h('label', { for: 'own' }, 'Input để chạy thử'), mine, bRun), load, out, foot);
  box.querySelector('.statement').removeAttribute('id');
  import('../vendor/editor.js').then(m => { ed = m.createEditor(host, store.get().code || starter, c => store.set({ code: c })); })
    .catch(() => { const t = h('textarea', { rows: 20, class: 'plain-ed', 'aria-label': 'Ô viết code C++' }); t.value = store.get().code || starter; t.oninput = () => store.set({ code: t.value }); host.append(t); ed = { get: () => t.value, set: s => { t.value = s; store.set({ code: s }); } }; });
  if (store.get().gate > 4) pass(3, foot);
}

// Cửa 5: nhìn lại
function gate5(box) {
  const lab = h('div'), note = h('textarea', { id: 'note', rows: 3 }), end = h('div', { 'aria-live': 'polite' }); note.value = store.get().note;
  box.append(h('h3', {}, 'Bẻ code của bạn cùng lớp'), lab, h('h3', {}, 'Nhận ra dạng bài'),
    choice('Bài nào dưới đây cũng giải được bằng tổng tiền tố và map?', [
      ['Tìm đường đi ngắn nhất giữa hai thành phố', false, 'Đây là bài đồ thị, không có đoạn liên tiếp nào để cộng dồn.'],
      ['Đếm đoạn con có số chữ A bằng số chữ B', true, 'Đổi A thành 1, B thành −1, các chữ khác thành 0. Bài trở thành đếm đoạn có tổng bằng 0.'],
      ['Tìm dãy con tăng dài nhất, không cần liên tiếp', false, 'Dãy con này không liên tiếp nên không tính được bằng hiệu hai tiền tố.']]),
    h('h3', {}, 'Ghi vào sổ dấu hiệu'), h('label', { for: 'note' }, 'Lần sau thấy điều gì trong đề, bạn sẽ nghĩ tới cách này? Viết bằng lời của mình.'), note,
    h('div', { class: 'row' }, h('button', { type: 'button', onclick: () => {
      const v = note.value.trim(); if (v.length < 10) { end.replaceChildren(h('p', { class: 'err' }, 'Viết ít nhất một câu ngắn, để tuần sau đọc lại còn hiểu.')); note.focus(); return; }
      store.set({ note: v, done: true }); end.replaceChildren(remark('Đã ghi vào sổ. Bạn vừa giải trọn một bài thi.'), h('p', {}, 'Tuần sau, hãy viết lại bài này từ khung trống. Làm lại được mới là đã học.'), h('a', { class: 'btn second', href: 'index.html#so' }, 'Mở sổ dấu hiệu'));
    } }, 'Ghi vào sổ')), end);
  mountBreak(lab, miniLevel);
}
draw();
