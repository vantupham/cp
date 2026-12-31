import { h } from './dom.js';
import { cards } from './data/cards.js';
/** Thẻ ghi nhớ của một bài: tự trả lời trong đầu rồi mới mở. null nếu bài không có thẻ. */
export function cardOf(id) {
  const c = cards.find(c => c.lesson === id);
  return c ? h('div', { class: 'card' }, h('h3', {}, `Thẻ ghi nhớ: ${c.title}`), h('p', { class: 'rules' }, 'Tự trả lời trong đầu trước, rồi mới bấm để xem đáp án.'), c.items.map(([q, a]) => h('details', {}, h('summary', {}, q), h('p', {}, a)))) : null;
}
