import { h } from '../dom.js';
const remark = t => h('p', { class: 'remark' }, t);

/** Tìm tay mọi đoạn con của a có tổng bằng K. Gọi done() khi tìm đủ. */
export function pickSegments(box, { a, K }, done) {
  const total = a.reduce((c, _, l) => { let s = 0; for (let r = l; r < a.length; r++) { s += a[r]; if (s === K) c++; } return c; }, 0), found = new Set();
  let start = null;
  const say = h('div', { 'aria-live': 'polite' }), list = h('ul', { class: 'found' });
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
      done();
    }
  }
  box.append(h('p', {}, `Với dãy này và K = ${K}, có ${total} đoạn con thỏa mãn. Bấm vào ô đầu rồi ô cuối để chọn một đoạn. Tìm cho đủ.`), h('div', { class: 'cells' }, cells), say, list);
}
