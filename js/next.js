// Bài nên làm tiếp và chữ trạng thái, dùng chung cho trang chủ, danh sách bài và cuối bài học.
import { lessons } from './data/lessons/index.js';
import { getLesson, started } from './store.js';

/** Bài đang học dở đầu tiên theo chặng, rồi tới bài chưa học đầu tiên. null: đã xong hết. */
export function nextLesson() {
  const order = [...lessons].sort((a, b) => a.stage - b.stage), todo = order.filter(l => !getLesson(l.id).done);
  return todo.find(l => started(getLesson(l.id))) || todo[0] || null;
}
export function lessonStatus(id) {
  const p = getLesson(id);
  return p.done ? 'Đã xong' : started(p) ? `Đang ở cửa ${p.gate}` : 'Chưa học';
}
export function lessonAction(id) {
  const p = getLesson(id);
  return p.done ? 'Xem lại bài học' : started(p) ? `Làm tiếp từ cửa ${p.gate}` : 'Vào bài học';
}
