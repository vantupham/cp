import { h, fmt } from '../dom.js';
const INT = 2147483647, TOP = Math.log10(9223372036854775807); // thước log, hết thước là giới hạn long long

/** Kéo các biến và xem giá trị nào vượt int. vars: [{key, label, max}], rows: [{label, value(v)}]. Giá trị phải nhỏ hơn 2^53. */
export function intRuler(box, { vars, rows }) {
  const lanes = rows.map(r => { const bar = h('span', { class: 'fill' }), val = h('span', { class: 'val' }); return { bar, val, el: h('div', { class: 'lane' }, h('span', { class: 'name' }, r.label), h('span', { class: 'track ruler', style: `--int:${Math.log10(INT) / TOP * 100}%` }, bar), val) }; });
  const ins = vars.map(v => ({ ...v, out: h('output', {}), range: h('input', { type: 'range', id: `keo-${v.key}`, min: 0, max: Math.log10(v.max).toFixed(5), step: 'any', value: 1, oninput: upd }) }));
  const read = ({ range, max }) => { const n = 10 ** +range.value; return n > max * 0.995 ? max : n < 100 ? Math.round(n) : Number(n.toPrecision(2)); };
  function upd() {
    const v = {};
    for (const x of ins) { v[x.key] = read(x); x.out.textContent = `${x.key} = ${fmt(v[x.key])}`; x.range.setAttribute('aria-valuetext', x.out.textContent); }
    rows.forEach((r, i) => { const n = r.value(v), late = n > INT; lanes[i].bar.style.width = Math.max(0, Math.log10(n) / TOP * 100) + '%'; lanes[i].el.classList.toggle('late', late); lanes[i].val.textContent = fmt(n) + (late ? ', vượt int' : ''); });
  }
  upd();
  box.append(h('div', { class: 'race' }, ins.map(x => [h('label', { for: `keo-${x.key}` }, x.label + ' ', x.out), x.range]), lanes.map(l => l.el),
    h('p', { class: 'rules' }, `Vạch đậm là giới hạn của int: ${fmt(INT)}. Hết thước là giới hạn của long long, khoảng 9,2 tỷ tỷ. Thước này không đều: dịch sang phải một chút là số đã lớn gấp nhiều lần.`)));
}
