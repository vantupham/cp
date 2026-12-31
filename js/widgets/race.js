import { h, fmt } from '../dom.js';

// Đường đua độ phức tạp: kéo n và xem cách nào kịp giờ.
const SPEED = 1e8;
const ALGOS = [['O(n³)', n => n ** 3 / 6], ['O(n²)', n => n * n / 2], ['O(n log n)', n => n * Math.log2(n)], ['O(n)', n => n]];
function dur(ops) {
  const s = ops / SPEED;
  if (s < 0.001) return 'dưới 1 mili giây'; if (s < 1) return `${Math.round(s * 1000)} mili giây`;
  if (s < 90) return `${s < 10 ? s.toFixed(1).replace('.', ',') : Math.round(s)} giây`; if (s < 5400) return `${Math.round(s / 60)} phút`;
  if (s < 172800) return `${Math.round(s / 3600)} giờ`; if (s < 86400 * 700) return `${Math.round(s / 86400)} ngày`; return `${fmt(Math.round(s / 31536000))} năm`;
}
export function race(box, { maxN, limit = 3, label, name = 'n', algos = ALGOS }) {
  const rows = algos.map(([algo]) => { const bar = h('span', { class: 'fill' }), val = h('span', { class: 'val' }); return { bar, val, el: h('div', { class: 'lane' }, h('span', { class: 'name' }, algo), h('span', { class: 'track' }, bar), val) }; });
  const out = h('output', {}), range = h('input', { type: 'range', id: 'n', min: 1, max: Math.log10(maxN).toFixed(5), step: 'any', value: 2, oninput: upd });
  function upd() {
    let n = 10 ** +range.value; n = n > maxN * 0.995 ? maxN : n < 100 ? Math.round(n) : Number(n.toPrecision(2)); out.textContent = `${name} = ${fmt(n)}`; range.setAttribute('aria-valuetext', out.textContent);
    rows.forEach((r, i) => { const s = algos[i][1](n) / SPEED; r.bar.style.width = Math.min(100, s / limit * 100) + '%'; r.el.classList.toggle('late', s > limit); r.val.textContent = dur(algos[i][1](n)) + (s > limit ? ', quá giờ' : ''); });
  }
  upd();
  box.append(h('div', { class: 'race' }, h('label', { for: 'n' }, label + ' ', out), range, rows.map(r => r.el)));
}
