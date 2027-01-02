import { h } from '../dom.js';

const row = (a, unit, onclick) => a.map((x, i) => h('button', { type: 'button', class: 'cell', 'aria-label': `Vị trí ${i + 1}, ${x} ${unit}`, onclick: () => onclick(i) }, String(x)));
const paint = (cells, on, cls) => cells.forEach((c, i) => { c.className = 'cell' + (on.includes(i) ? ' ' + cls : ''); });
/** Gọi fn(i, j) với i < j sau mỗi lần chọn đủ hai ô khác nhau. */
function pairs(a, unit, fn) {
  let first = null;
  const cells = row(a, unit, i => {
    if (first === null) { first = i; paint(cells, [i], 'sel'); return; }
    if (first === i) { first = null; paint(cells, [], ''); return; } // bấm lại để bỏ chọn
    const l = Math.min(first, i), r = Math.max(first, i); first = null; paint(cells, [l, r], fn(l, r) ? 'good' : 'bad');
  });
  return cells;
}
const gap = a => { let b = Infinity; a.forEach((x, i) => a.slice(0, i).forEach(y => { b = Math.min(b, Math.abs(x - y)); })); return b; };

/** Tìm cặp gần nhau nhất, trên từng dãy một. rounds: [{ values, intro, end }]. Gọi done() khi tìm đúng ở dãy cuối. */
export function closest(box, { rounds, unit }, done = () => {}) {
  let tries = 0;
  rounds.forEach(({ values, intro, end }, k) => {
    const say = h('div', { 'aria-live': 'polite' }), part = h('div', { hidden: k > 0 }); let n = 0, ok = false;
    const cells = pairs(values, unit, (l, r) => {
      const d = Math.abs(values[l] - values[r]), right = d === gap(values); if (!ok) n++;
      say.replaceChildren(h('p', { class: right ? 'remark' : '' }, right ? `Đúng, chỉ lệch ${d} ${unit}!` : `${values[l]} và ${values[r]} lệch ${d} ${unit}. Còn cặp khác gần hơn.`));
      if (right) { say.append(h('p', {}, `${k ? `Lần này bạn thử ${n} cặp, lần trước ${tries} cặp.` : `Bạn đã thử ${n} cặp.`} ${end}`)); if (!ok) { ok = true; if (k + 1 < rounds.length) { tries = n; box.children[k + 1].hidden = false; } else done(); } }
      return right;
    });
    part.append(h('p', {}, intro), h('div', { class: 'cells' }, cells), say); box.append(part);
  });
}

/** Dãy đã xếp: chọn hai bạn bất kỳ, xem có ai đứng giữa và gần hơn không. */
export function between(box, { values: a, unit }) {
  const say = h('div', { 'aria-live': 'polite' }, h('p', {}, 'Chưa chọn cặp nào.')), all = a.length * (a.length - 1) / 2;
  const cells = pairs(a, unit, (l, r) => {
    const near = r === l + 1, d = a[r] - a[l];
    say.replaceChildren(near ? h('p', {}, h('strong', {}, 'Cặp này phải xét. '), `Không có ai đứng giữa ${a[l]} và ${a[r]}. Hai bạn lệch ${d} ${unit}.`)
      : h('p', {}, h('strong', {}, 'Cặp này bỏ qua được. '), `Giữa ${a[l]} và ${a[r]} có ${a[l + 1]}. Bạn này chỉ cách ${a[l]} có ${a[l + 1] - a[l]} ${unit}, ${a[l + 1] === a[r] ? 'không xa hơn' : 'gần hơn'} ${d} ${unit}.`));
    return near;
  });
  box.append(h('p', {}, `Chọn hai bạn bất kỳ trong dãy đã xếp. Hãy thử tìm một cặp không đứng cạnh nhau mà vẫn phải xét.`), h('div', { class: 'cells' }, cells), say,
    h('p', { class: 'rules' }, `Dãy này có ${all} cặp, nhưng chỉ có ${a.length - 1} cặp đứng cạnh nhau.`));
}
