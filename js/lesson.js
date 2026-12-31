import { h, calm } from './dom.js';
import * as store from './store.js';
import { mountBreak } from './break.js';
import { lessons, lessonUrl } from './data/lessons/index.js';
import { nextLesson } from './next.js';
import { cardOf } from './card.js';
import { pythonTable } from './reference.js';
import { mountChallenge } from './challenge.js';
import { mountJudge } from './judge.js';

// Khung 5 cửa của bài học và khung 2 bước của bài luyện. Nội dung nằm ở js/data/lessons/<id>.js.
const id = new URLSearchParams(location.search).get('id');
const root = document.getElementById('lesson'), head = document.getElementById('lesson-head');
const progressOf = () => store.getLesson(id), save = patch => store.setLesson(id, patch);
let lesson;
let titles = ['Hiểu đề', 'Đọc giới hạn', 'Chọn hướng', 'Viết code', 'Nhìn lại'], builders = [gate1, gate2, gate3, gate4, gate5], unit = 'Cửa';
const bodies = [];

function draw() {
  root.replaceChildren();
  titles.forEach((t, i) => {
    const body = bodies[i] = h('div', { class: 'gate-body' });
    root.append(h('section', { class: 'gate', id: `cua-${i + 1}` }, h('h2', { tabindex: '-1' }, h('span', { class: 'num' }, `${unit} ${i + 1}`), ' ' + t), body));
    fill(i);
  });
}
function fill(i) {
  const open = progressOf().gate > i, sec = bodies[i].parentElement;
  sec.classList.toggle('locked', !open);
  bodies[i].replaceChildren();
  if (open) builders[i](bodies[i]);
  else bodies[i].append(h('p', {}, `Mở sau khi bạn qua ${unit.toLowerCase()} ${i}.`),
    i === 3 && h('button', { type: 'button', class: 'quiet', onclick: () => { save({ gate: 4 }); [1, 2, 3].forEach(fill); go(3); } }, 'Mình biết hướng giải rồi, cho viết code luôn'));
}
function go(i) { const s = bodies[i].parentElement; s.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); s.querySelector('h2').focus({ preventScroll: true }); }
function pass(i, box) { // qua cửa i (đếm từ 0)
  if (progressOf().gate < i + 2) { save({ gate: i + 2 }); fill(i + 1); }
  if (!box.querySelector('.next')) box.append(h('button', { type: 'button', class: 'second next', onclick: () => go(i + 1) }, `Sang ${unit.toLowerCase()} ${i + 2}: ${titles[i + 1]}`));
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
    foot.append(h('h3', {}, why.title), h('p', {}, why.text), why.steps && h('ol', { class: 'derive' }, why.steps.map(([eq, note]) => h('li', {}, h('code', {}, eq), h('span', {}, note)))), why.after && h('p', {}, why.after), h('h3', {}, why.lab || 'Xem từng bước'), lab, end);
    widget(lab, params); pass(2, end);
  };
  box.append(choice(question.q, question.options, reveal), foot);
  if (progressOf().gate > 3) reveal();
}

const extra = () => (lesson.reference === 'python' ? pythonTable() : null);
// Cửa 4: viết và chấm C++
function gate4(box) {
  const foot = mountJudge(box, { problem: lesson.problem, tips: lesson.tips, extra: extra(), goTo: go, code: progressOf().code, save: code => save({ code }), onFull: foot => pass(3, foot) });
  if (progressOf().gate > 4) pass(3, foot);
}

// Cửa 5: nhìn lại
function gate5(box) {
  const card = h('div'); if (progressOf().done) showCard(card);
  const { level, question } = lesson.review;
  const lab = h('div'), note = h('textarea', { id: 'note', rows: 3 }), end = h('div', { 'aria-live': 'polite' }); note.value = progressOf().note;
  box.append(h('h3', {}, 'Bẻ code của bạn cùng lớp'), lab, h('h3', {}, 'Nhận ra dạng bài'),
    choice(question.q, question.options),
    h('h3', {}, 'Ghi vào sổ dấu hiệu'), h('label', { for: 'note' }, 'Lần sau thấy điều gì trong đề, bạn sẽ nghĩ tới cách này? Viết bằng lời của mình.'), note,
    h('div', { class: 'row' }, h('button', { type: 'button', onclick: () => {
      const v = note.value.trim(); if (v.length < 10) { end.replaceChildren(h('p', { class: 'err' }, 'Viết ít nhất một câu ngắn, để tuần sau đọc lại còn hiểu.')); note.focus(); return; }
      save({ note: v, done: true }); showCard(card);
      end.replaceChildren(remark('Đã ghi vào sổ. Bạn vừa giải trọn một bài thi.'), h('p', {}, 'Tuần sau, hãy viết lại bài này từ khung trống. Làm lại được mới là đã học.'), h('div', { class: 'row' }, nextButton(), h('a', { class: 'btn second', href: 'index.html#so' }, 'Mở sổ dấu hiệu')));
    } }, 'Ghi vào sổ')), end, card);
  mountBreak(lab, level);
}
const showCard = box => box.replaceChildren(cardOf(id) || '');
function nextButton() {
  const l = nextLesson();
  return h('a', { class: 'btn', href: l ? lessonUrl(l.id) : 'danh-sach.html' }, l ? `Bài tiếp theo: ${l.title}` : 'Về danh sách bài');
}

// Bài luyện: đoán trước một câu, rồi viết code. Xong khi được 100 điểm.
function step1(box) {
  const { q, options } = lesson.predict, foot = h('div');
  box.append(choice(q, options, () => pass(0, foot)), foot);
  if (progressOf().gate > 1) pass(0, foot);
}
function step2(box) {
  const finish = foot => { if (!foot.querySelector('.after')) foot.append(h('div', { class: 'after' }, h('p', {}, lesson.after), h('div', { class: 'row' }, nextButton(), h('a', { class: 'btn second', href: 'danh-sach.html' }, 'Danh sách bài')))); };
  const foot = mountJudge(box, { problem: lesson.problem, tips: lesson.tips, extra: extra(), goTo: go, code: progressOf().code, save: code => save({ code }), onFull: foot => { save({ done: true }); finish(foot); } });
  if (progressOf().done) finish(foot);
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
  if (entry.kind === 'practice') { titles = ['Đoán trước', 'Viết code']; builders = [step1, step2]; unit = 'Bước'; }
  document.title = `${lesson.title} | Nghĩ Rồi Code`;
  head.replaceChildren(h('h1', {}, lesson.title), h('div', { class: 'statement', id: 'de', html: lesson.statement }));
  if (entry.kind === 'challenge') { head.querySelector('.statement').removeAttribute('id'); mountChallenge(root, lesson, { nextButton }); }
  else draw();
  // Tab khác vừa nhập hoặc xóa tiến độ: mở lại bài, để code cũ ở đây không ghi đè lên.
  store.onExternal(replaced => { if (replaced) location.reload(); });
}
start();
