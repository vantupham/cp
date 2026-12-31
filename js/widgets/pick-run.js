import { h } from '../dom.js';

/** Chọn đợt liên tiếp dài nhất gồm các ngày đạt ok(x). Gọi done() khi chọn đúng. */
export function pickRun(box, { values, ok, unit, intro }, done) {
  let start = null, best = 0;
  for (let i = 0, d = 0; i < values.length; i++) { d = ok(values[i]) ? d + 1 : 0; best = Math.max(best, d); }
  const say = h('div', { 'aria-live': 'polite' });
  const cells = values.map((x, i) => h('button', { type: 'button', class: 'cell', 'aria-label': `Ngày ${i + 1}, ${x} ${unit}`, onclick: () => pick(i) }, String(x)));
  const paint = (l, r, cls) => cells.forEach((c, i) => { c.className = 'cell' + (i >= l && i <= r ? ' ' + cls : ''); });
  const tell = (t, cls) => say.replaceChildren(h('p', { class: cls || '' }, t));
  function pick(i) {
    if (start === null) { start = i; paint(i, i, 'sel'); return tell('Giờ chọn ngày cuối của đợt. Bấm lại chính ô này nếu đợt chỉ có một ngày.'); }
    const l = Math.min(start, i), r = Math.max(start, i), cool = values.findIndex((x, j) => j >= l && j <= r && !ok(x)), len = r - l + 1;
    start = null; paint(l, r, cool < 0 && len === best ? 'good' : 'bad');
    if (cool >= 0) return tell(`Ngày ${cool + 1} chỉ có ${values[cool]} ${unit}, nên đợt nóng bị đứt ở đó.`);
    if (len === best) { tell(`Đúng, ${best} ngày liên tiếp!`, 'remark'); return done(); }
    if (ok(values[l - 1]) || ok(values[r + 1])) return tell('Đợt này còn kéo dài thêm được.');
    tell(`Đây là một đợt nóng ${len} ngày, nhưng còn đợt khác dài hơn.`);
  }
  box.append(h('p', {}, intro), h('div', { class: 'cells' }, cells), say);
}
