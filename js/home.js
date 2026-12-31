import { h } from './dom.js';
import { levels } from './data/levels.js';
import { mountBreak } from './break.js';
import { lessons, lessonUrl } from './data/lessons/index.js';
import * as store from './store.js';

const tabs = document.getElementById('tabs'), stage = document.getElementById('stage'), book = document.getElementById('book');
let cur = 0;

function drawTabs() {
  tabs.replaceChildren(...levels.map((l, i) => h('button', { type: 'button', class: 'tab', 'aria-pressed': String(i === cur), onclick: () => open(i) },
    `Màn ${i + 1}. ${l.title}`, store.get().broken[l.id] ? h('span', { class: 'done' }, ' đã bẻ') : '')));
}
function drawBook() {
  const s = store.get(), items = Object.values(s.broken).map(b => h('li', {}, h('p', { class: 'sign' }, b.sign), h('p', { class: 'from' }, `Từ màn "${b.title}"`)));
  for (const l of lessons) {
    const { note } = store.getLesson(l.id);
    if (note) items.push(h('li', {}, h('p', { class: 'sign' }, note), h('p', { class: 'from' }, `Bạn tự viết sau ${l.name || `bài "${l.title}"`}`)));
  }
  book.replaceChildren(items.length ? h('ul', { class: 'signs' }, items) : h('p', {}, 'Sổ đang trống. Bẻ được một màn ở trên, dấu hiệu đầu tiên sẽ xuất hiện ở đây.'));
  document.getElementById('reset').hidden = !items.length;
}
function open(i, focus) {
  cur = i; drawTabs();
  mountBreak(stage, levels[i], {
    onBroken: () => { drawTabs(); drawBook(); },
    next: () => i + 1 < levels.length
      ? h('button', { type: 'button', class: 'second', onclick: () => open(i + 1, true) }, `Sang màn ${i + 2}`)
      : h('a', { class: 'btn second', href: lessonUrl(lessons[0].id) }, 'Giải trọn một bài thi')
  });
  if (focus) { document.getElementById('play').scrollIntoView(); stage.querySelector('input,textarea').focus({ preventScroll: true }); }
}
const first = levels.findIndex(l => !store.get().broken[l.id]);
open(first < 0 ? 0 : first); drawBook();
const go = document.getElementById('lesson-link'), g = store.getLesson(lessons[0].id);
if (g.done) go.textContent = 'Xem lại bài mẫu'; else if (g.gate > 1) go.textContent = `Làm tiếp từ cửa ${g.gate}`;
document.getElementById('reset').addEventListener('click', () => { if (confirm('Xóa toàn bộ tiến độ và sổ dấu hiệu trên máy này?')) store.reset(); });
