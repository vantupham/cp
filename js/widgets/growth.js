import { h, codeBlock, fmt } from '../dom.js';

/** Các câu trả lời. Đáp án đúng được suy ra từ số bước đếm thật, x là khi n, y là khi 2n. */
export const GROW = [
  ['Thêm 1 bước', (x, y) => y - x === 1], ['Gấp khoảng 1,4 lần', (x, y) => y / x > 1.3 && y / x < 1.5],
  ['Gấp đôi', (x, y) => y / x > 1.9 && y / x < 2.1], ['Gấp bốn', (x, y) => y / x > 3.8 && y / x < 4.2]
];
/**
 * n gấp đôi thì số bước tăng thế nào: đoán trước rồi xem máy đếm thật.
 * items: [{ code, n, count, why }], count(n) là bản JS chạy đúng vòng lặp trong code và trả về buoc.
 */
export function growth(box, { items, end }) {
  const board = h('div', { class: 'board' }), side = h('div', { 'aria-live': 'polite' }); let k = 0, wrong = 0;
  const go = b => { side.append(b); if (k) b.focus({ preventScroll: true }); };
  function ask() {
    const { code, n, count, why } = items[k]; board.replaceChildren(codeBlock(code, 'Đoạn code cần đếm bước'));
    const opts = h('div', { class: 'opts' }, GROW.map(([label, ok]) => h('button', { type: 'button', class: 'opt', onclick: () => {
      const c = [n, 2 * n, 4 * n].map(x => [x, count(x)]), right = ok(c[0][1], c[1][1]); if (!right) wrong++;
      side.replaceChildren(h('p', {}, h('strong', {}, right ? `Đúng, ${label.toLowerCase()}. ` : `Chưa phải, ${GROW.find(g => g[1](c[0][1], c[1][1]))[0].toLowerCase()}. `), why),
        h('div', { class: 'grow' }, c.map(([x, y]) => h('div', {}, h('span', {}, `n = ${fmt(x)}`), h('span', { class: 'track' }, h('span', { class: 'fill', style: `width:${y / c[2][1] * 100}%` })), h('span', {}, `${fmt(y)} bước`)))));
      k++; go(k < items.length ? h('button', { type: 'button', class: 'second', onclick: ask }, 'Đoạn tiếp theo')
        : h('div', {}, h('p', { class: 'remark' }, end), h('p', {}, wrong ? `Bạn đoán lệch ${wrong} lần.` : 'Bạn đoán đúng cả.'), h('button', { type: 'button', class: 'quiet', onclick: () => { k = wrong = 0; ask(); } }, 'Làm lại từ đầu')));
    } }, label)));
    side.replaceChildren(h('p', { class: 'rules' }, `Đoạn ${k + 1} trong ${items.length}`), h('p', { class: 'q' }, 'n tăng gấp đôi thì số bước thay đổi thế nào?'), opts);
    if (k) opts.firstChild.focus({ preventScroll: true });
  }
  box.append(h('div', { class: 'scope' }, board, side)); ask();
}
