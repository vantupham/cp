// Trang danh sách bài theo chặng.
import { h } from './dom.js';
import { stages } from './data/stages.js';
import { levels, levelUrl } from './data/levels.js';
import { lessons, lessonUrl } from './data/lessons/index.js';
import { nextLesson, lessonStatus, lessonAction } from './next.js';
import * as store from './store.js';

const next = document.getElementById('next'), list = document.getElementById('stages');
const link = (href, text) => h('a', { href }, text);
const item = (href, title, kind, text, status, done) => h('li', {}, h('div', {}, h('p', { class: 'item' }, link(href, title)), h('p', { class: 'from' }, `${kind}. ${text}`)), h('p', { class: 'status' + (done ? ' ok' : '') }, status));

function drawNext() {
  const l = nextLesson();
  next.replaceChildren(...(l
    ? [h('h2', {}, `Nên làm tiếp: ${l.title}`), h('p', {}, l.summary), h('p', {}, h('a', { class: 'btn', href: lessonUrl(l.id) }, lessonAction(l.id)))]
    : [h('h2', {}, 'Bạn đã xong mọi bài ở đây'), h('p', {}, 'Chọn một bài và viết lại từ khung trống. Làm lại được mới là đã học. Rồi luyện thêm ở ',
      link('https://lqdoj.edu.vn', 'LQDOJ'), ', ', link('https://oj.vnoi.info', 'VNOJ'), ' hoặc ', link('https://cses.fi/problemset/', 'CSES'), '.')]));
}
function drawStages() {
  const { broken } = store.get(), empty = [];
  const parts = stages.map(s => {
    const ls = lessons.filter(l => l.stage === s.id), vs = levels.filter(l => l.stage === s.id);
    if (!ls.length && !vs.length) { empty.push(s); return null; }
    return h('section', { class: 'stage', id: `chang-${s.id}` }, h('h2', {}, `Chặng ${s.id}. ${s.title}`), h('p', { class: 'rules' }, s.topics), h('ul', { class: 'items' },
      ls.map(l => item(lessonUrl(l.id), l.title, { practice: 'Bài luyện', challenge: 'Thử thách' }[l.kind] || 'Bài học', l.summary, lessonStatus(l.id), store.getLesson(l.id).done)),
      vs.map(l => item(levelUrl(l.id), l.title, 'Bẻ Code', l.task, broken[l.id] ? 'Đã bẻ' : 'Chưa bẻ', !!broken[l.id]))));
  }).filter(Boolean);
  if (empty.length) parts.push(h('p', { class: 'soon' }, h('strong', {}, 'Đang soạn: '), empty.map(s => `chặng ${s.id} (${s.title})`).join(', ') + '.'));
  list.replaceChildren(...parts);
}
const draw = () => { drawNext(); drawStages(); };
draw(); store.onExternal(draw);
