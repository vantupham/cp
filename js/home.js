import { h } from './dom.js';
import { levels } from './data/levels.js';
import { mountBreak } from './break.js';
import { lessons, lessonUrl } from './data/lessons/index.js';
import { nextLesson, lessonAction } from './next.js';
import { cardOf } from './card.js';
import * as store from './store.js';
import * as backup from './backup.js';

const $ = id => document.getElementById(id), tabs = $('tabs'), stage = $('stage'), book = $('book');
let cur = 0, shown = []; // shown: các màn hiện ở trang chủ, phần còn lại nằm ở danh sách
const SHOW = 3, broken = i => !!store.get().broken[levels[i].id];
/** Các màn khác i theo thứ tự nên làm: chưa bẻ trước, tính từ sau i rồi vòng lại. */
const others = i => levels.map((_, k) => (i + 1 + k) % levels.length).filter(k => k !== i).sort((a, b) => broken(a) - broken(b));

function drawTabs() {
  tabs.replaceChildren(...shown.map(i => [i, levels[i]]).map(([i, l]) => h('button', { type: 'button', class: 'tab', 'aria-pressed': String(i === cur), onclick: () => open(i) },
    `Màn ${i + 1}. ${l.title}`, store.get().broken[l.id] ? h('span', { class: 'done' }, ' đã bẻ') : '')), h('a', { class: 'tab-all', href: 'danh-sach.html' }, `Xem tất cả ${levels.length} màn`));
}
function drawBook() {
  const s = store.get(), items = Object.values(s.broken).map(b => h('li', {}, h('p', { class: 'sign' }, b.sign), h('p', { class: 'from' }, `Từ màn "${b.title}"`)));
  for (const l of lessons) {
    const { note } = store.getLesson(l.id);
    if (note) items.push(h('li', {}, h('p', { class: 'sign' }, note), h('p', { class: 'from' }, `Bạn tự viết sau bài "${l.title}"`)));
  }
  book.replaceChildren(items.length ? h('ul', { class: 'signs' }, items) : h('p', {}, 'Sổ đang trống. Bẻ được một màn ở trên, dấu hiệu đầu tiên sẽ xuất hiện ở đây.'));
  $('cards').replaceChildren(...lessons.filter(l => store.getLesson(l.id).done).map(l => cardOf(l.id)).filter(Boolean));
  $('reset').hidden = $('export').hidden = !store.hasProgress(s);
  $('undo').hidden = !store.before();
}
function drawLink() {
  const l = nextLesson() || lessons[0];
  $('lesson-link').textContent = lessonAction(l.id); $('lesson-link').href = lessonUrl(l.id);
  $('lesson-summary').textContent = (l.kind ? `${l.kind === 'practice' ? 'Bài luyện' : 'Thử thách'} "${l.title}". ` : '') + l.summary;
}
function open(i, focus) {
  if (!shown.includes(i)) shown = [i, ...others(i)].slice(0, SHOW).sort((a, b) => a - b);
  cur = i; drawTabs();
  mountBreak(stage, levels[i], {
    onBroken: () => { drawTabs(); drawBook(); },
    next: () => {
      const k = others(i)[0];
      return k !== undefined && !broken(k)
        ? h('button', { type: 'button', class: 'second', onclick: () => open(k, true) }, `Sang màn ${k + 1}`)
        : h('a', { class: 'btn second', href: lessonUrl((nextLesson() || lessons[0]).id) }, 'Giải trọn một bài thi');
    }
  });
  if (focus) { $('play').scrollIntoView(); stage.querySelector('input,textarea').focus({ preventScroll: true }); }
}
function drawAll(id) {
  shown = [];
  const asked = levels.findIndex(l => l.id === id), first = levels.findIndex(l => !store.get().broken[l.id]);
  open(Math.max(0, asked < 0 ? first : asked)); drawBook(); drawLink();
}
drawAll(new URLSearchParams(location.search).get('man')); // ?man=<id> mở thẳng một màn
store.onExternal(replaced => { if (replaced) drawAll(); else { drawTabs(); drawBook(); drawLink(); } });

// Xuất, nhập và xóa tiến độ
const say = (text, bad) => $('data-say').replaceChildren(h('p', { class: bad ? 'err' : '' }, text));
$('export').addEventListener('click', () => {
  const name = backup.fileName(), url = URL.createObjectURL(new Blob([backup.toText(store.get())], { type: 'application/json' }));
  const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  say(`Đang tải file ${name}. Nếu không thấy file, hãy mở trang này bằng Chrome hoặc Safari rồi thử lại.`);
});
$('import').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async e => {
  const file = e.target.files[0]; if (!file) return;
  let text = '';
  try { if (file.size <= backup.MAX_BYTES) text = await file.text(); } catch { return say('Không đọc được file. Hãy chọn lại.', true); } finally { e.target.value = ''; }
  if (file.size > backup.MAX_BYTES) return say('File quá lớn, không phải file tiến độ của trang này.', true);
  const { data, error } = backup.parse(text);
  if (error) return say(error, true);
  if (!confirm(`File có ${backup.summary(data)}.\nMáy này đang có ${backup.summary(store.get())}.\n\nThay toàn bộ tiến độ trên máy này bằng dữ liệu trong file?`)) return say('Đã hủy. Tiến độ trên máy này giữ nguyên.');
  if (!store.replace(data)) return say('Trình duyệt không lưu được, có thể vì hết chỗ hoặc đang ở chế độ ẩn danh. Tiến độ cũ vẫn giữ nguyên.', true);
  drawAll(); say(`Đã nhập ${backup.summary(data)}.`);
});
$('undo').addEventListener('click', () => {
  const old = store.before(); if (!old) return drawBook();
  if (!confirm(`Quay về tiến độ trước khi nhập, có ${backup.summary(old)}? Những gì bạn làm sau lần nhập sẽ mất.`)) return;
  if (!store.undo()) return say('Chưa hoàn tác được. Tiến độ hiện tại vẫn giữ nguyên.', true);
  drawAll(); say('Đã quay về tiến độ trước khi nhập.'); $('import').focus();
});
$('reset').addEventListener('click', () => { if (confirm('Xóa toàn bộ tiến độ và sổ dấu hiệu trên máy này?')) store.reset(); });
