import { h, codeBlock, fmt, calm } from './dom.js';
import * as store from './store.js';
import { mountBreak } from './break.js';
import { lessons, lessonUrl } from './data/lessons/index.js';
import { nextLesson } from './next.js';
import { compile, run, readErrors, explainCrash, progress } from './runner.js';

// Khung 5 cửa, dùng chung cho mọi bài. Nội dung nằm ở js/data/lessons/<id>.js.
const id = new URLSearchParams(location.search).get('id');
const root = document.getElementById('lesson'), head = document.getElementById('lesson-head');
const progressOf = () => store.getLesson(id), save = patch => store.setLesson(id, patch);
let lesson;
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
  const open = progressOf().gate > i, sec = bodies[i].parentElement;
  sec.classList.toggle('locked', !open);
  bodies[i].replaceChildren();
  if (open) builders[i](bodies[i]);
  else bodies[i].append(h('p', {}, `Mở sau khi bạn qua cửa ${i}.`),
    i === 3 && h('button', { type: 'button', class: 'quiet', onclick: () => { save({ gate: 4 }); [1, 2, 3].forEach(fill); go(3); } }, 'Mình biết hướng giải rồi, cho viết code luôn'));
}
function go(i) { const s = bodies[i].parentElement; s.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); s.querySelector('h2').focus({ preventScroll: true }); }
function pass(i, box) { // qua cửa i (đếm từ 0)
  if (progressOf().gate < i + 2) { save({ gate: i + 2 }); fill(i + 1); }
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

// Cửa 1: tự tay làm một ví dụ nhỏ
function gate1(box) {
  const { widget, params, after } = lesson.understand, foot = h('div');
  widget(box, params, () => { foot.replaceChildren(h('p', {}, after)); pass(0, foot); });
  box.append(foot);
  if (progressOf().gate > 1) pass(0, foot);
}

// Cửa 2: từ giới hạn suy ra độ phức tạp
function gate2(box) {
  const { intro, widget, params, questions } = lesson.limits, foot = h('div');
  let ok = 0; const one = () => { if (++ok === questions.length) pass(1, foot); };
  box.append(h('p', {}, intro)); widget(box, params);
  box.append(...questions.map(x => choice(x.q, x.options, one)), foot);
  if (progressOf().gate > 2) pass(1, foot);
}

// Cửa 3: chọn hướng, rồi xem thuật toán chạy
function gate3(box) {
  const { question, why, widget, params } = lesson.approach, foot = h('div');
  const reveal = () => {
    if (foot.childNodes.length) return;
    const lab = h('div'), end = h('div');
    foot.append(h('h3', {}, why.title), h('p', {}, why.text), h('h3', {}, 'Xem từng bước'), lab, end);
    widget(lab, params); pass(2, end);
  };
  box.append(choice(question.q, question.options, reveal), foot);
  if (progressOf().gate > 3) reveal();
}

// Cửa 4: viết và chấm C++
function gate4(box) {
  const { makeTests, subtasks, sample, starter, solution, size, describe } = lesson.problem, tips = lesson.tips;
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
    if (r.ok) return r.wasm;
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
    const t = tests[bad.i];
    if (bad.r.status === 'tle') say.append(h('p', {}, `Với n = ${fmt(size(t))}, code chạy quá 3 giây. Quay lại làn đua ở cửa 2: thuật toán của bạn đang ở làn nào?`));
    else if (bad.r.status === 're') say.append(h('p', {}, explainCrash(bad.r)));
    else {
      say.append(h('p', {}, `${describe(t)}: cần ${/^-?\d+$/.test(t.want) ? fmt(t.want) : t.want}, code in ra ${bad.r.stdout.trim().slice(0, 60) || 'không gì cả'}.`));
      const o = await compile(src, { overflow: true });
      if (o.ok) { const r2 = await run(o.wasm, t.stdin, 6000); if (r2.status === 're') say.append(h('p', {}, h('strong', {}, 'Tràn số. '), 'Có một phép tính vượt quá sức chứa của kiểu int. Xem lại các biến chứa tổng và đáp án.')); }
    }
    if (tries >= 2 && !sol.isConnected) foot.prepend(sol);
  }
  const hintBox = h('ol', { class: 'hints' }), bHint = h('button', { type: 'button', class: 'quiet', onclick: () => { hintBox.append(h('li', {}, tips[hint++])); if (hint >= tips.length) bHint.remove(); } }, 'Gợi ý');
  const sol = h('details', { class: 'sol' }, h('summary', {}, 'Xem lời giải mẫu'), h('p', {}, 'Đọc cho hiểu, đóng lại, rồi tự viết. Chép lại thì mai sẽ quên.'), h('div', { class: 'board' }, codeBlock(solution)));
  const reset = h('button', { type: 'button', class: 'quiet', onclick: () => { if (confirm('Thay code hiện tại bằng khung ban đầu?')) ed.set(starter); } }, 'Về khung ban đầu');
  box.append(h('p', {}, 'Phần đọc input đã viết sẵn. Lần bấm chạy đầu tiên sẽ tải trình biên dịch C++, khoảng 27 MB, nên dùng Wi-Fi. Các lần sau dùng lại bản đã lưu.'),
    h('details', {}, h('summary', {}, 'Xem lại đề'), document.getElementById('de').cloneNode(true)), host,
    h('div', { class: 'row' }, bJudge, bHint, reset), hintBox,
    h('div', { class: 'own' }, h('label', { for: 'own' }, 'Input để chạy thử'), mine, bRun), load, out, foot);
  box.querySelector('.statement').removeAttribute('id');
  import('../vendor/editor.js').then(m => { ed = m.createEditor(host, progressOf().code || starter, c => save({ code: c })); })
    .catch(() => { const t = h('textarea', { rows: 20, class: 'plain-ed', 'aria-label': 'Ô viết code C++' }); t.value = progressOf().code || starter; t.oninput = () => save({ code: t.value }); host.append(t); ed = { get: () => t.value, set: s => { t.value = s; save({ code: s }); } }; });
  if (progressOf().gate > 4) pass(3, foot);
}

// Cửa 5: nhìn lại
function gate5(box) {
  const { level, question } = lesson.review;
  const lab = h('div'), note = h('textarea', { id: 'note', rows: 3 }), end = h('div', { 'aria-live': 'polite' }); note.value = progressOf().note;
  box.append(h('h3', {}, 'Bẻ code của bạn cùng lớp'), lab, h('h3', {}, 'Nhận ra dạng bài'),
    choice(question.q, question.options),
    h('h3', {}, 'Ghi vào sổ dấu hiệu'), h('label', { for: 'note' }, 'Lần sau thấy điều gì trong đề, bạn sẽ nghĩ tới cách này? Viết bằng lời của mình.'), note,
    h('div', { class: 'row' }, h('button', { type: 'button', onclick: () => {
      const v = note.value.trim(); if (v.length < 10) { end.replaceChildren(h('p', { class: 'err' }, 'Viết ít nhất một câu ngắn, để tuần sau đọc lại còn hiểu.')); note.focus(); return; }
      save({ note: v, done: true }); const l = nextLesson();
      end.replaceChildren(remark('Đã ghi vào sổ. Bạn vừa giải trọn một bài thi.'), h('p', {}, 'Tuần sau, hãy viết lại bài này từ khung trống. Làm lại được mới là đã học.'), h('div', { class: 'row' },
        h('a', { class: 'btn', href: l ? lessonUrl(l.id) : 'danh-sach.html' }, l ? `Bài tiếp theo: ${l.title}` : 'Về danh sách bài'), h('a', { class: 'btn second', href: 'index.html#so' }, 'Mở sổ dấu hiệu')));
    } }, 'Ghi vào sổ')), end);
  mountBreak(lab, level);
}

function problemPage(title, text) {
  document.title = `${title} | Nghĩ Rồi Code`;
  head.replaceChildren(h('h1', {}, title), h('p', { class: 'lead' }, text), h('p', {}, h('a', { class: 'btn', href: 'index.html' }, 'Về trang chủ')));
}
async function start() {
  const entry = lessons.find(l => l.id === id);
  if (!entry) return problemPage('Không tìm thấy bài này', 'Địa chỉ có thể bị thiếu hoặc gõ nhầm. Hãy mở lại bài từ trang chủ.');
  try { ({ lesson } = await entry.load()); }
  catch { return problemPage('Chưa tải được bài', 'Kiểm tra mạng rồi tải lại trang. Tiến độ của bạn vẫn còn trên máy này.'); }
  document.title = `${lesson.title} | Nghĩ Rồi Code`;
  head.replaceChildren(h('h1', {}, lesson.title), h('div', { class: 'statement', id: 'de', html: lesson.statement }));
  draw();
  // Tab khác vừa nhập hoặc xóa tiến độ: mở lại bài, để code cũ ở đây không ghi đè lên.
  store.onExternal(replaced => { if (replaced) location.reload(); });
}
start();
