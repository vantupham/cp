import { h, fmt } from '../dom.js';

const LIMIT = 3e8, sup = n => [...String(n)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
/** Mỗi kiểu vét cạn: tên và log10 của số trường hợp. Dùng log để không tràn khi n lớn. */
export const KINDS = [
  ['Mọi cặp', n => Math.log10(n * (n - 1) / 2)], ['Mọi bộ ba', n => Math.log10(n * (n - 1) * (n - 2) / 6)],
  ['Mọi tập con', n => n * Math.log10(2)], ['Mọi thứ tự', n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log10(i); return s; }]
];
export const inTime = log => 10 ** log <= LIMIT;
const show = log => (log < 13 ? fmt(Math.round(10 ** log)) : `khoảng 10${sup(Math.round(log))}`);

/** Với từng n, đoán xem kiểu vét cạn nào còn kịp trong 3 giây. rounds: [{ n, why }]. */
export function cases(box, { rounds, end }) {
  const lab = h('div', { class: 'cases' }); let k = 0, wrong = 0;
  function ask() {
    const { n, why } = rounds[k], say = h('div', { 'aria-live': 'polite' }), check = h('button', { type: 'button', onclick: reveal }, 'Kiểm tra');
    const btns = KINDS.map(([ten]) => h('button', { type: 'button', class: 'opt', 'aria-pressed': 'false', onclick: e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); } }, ten));
    function reveal() {
      check.remove(); let miss = 0;
      const rows = KINDS.map(([ten, log], i) => {
        const x = log(n), ok = inTime(x), right = ok === (btns[i].getAttribute('aria-pressed') === 'true'); if (!right) miss++; btns[i].disabled = true;
        return h('tr', {}, h('td', {}, ten), h('td', {}, show(x)), h('td', {}, h('span', { class: 'mark ' + (ok ? 'ok' : 'tle') }, ok ? 'Kịp' : 'Quá giờ'), right ? '' : ' bạn đoán khác'));
      });
      wrong += miss; k++;
      const go = k < rounds.length ? h('button', { type: 'button', class: 'second', onclick: ask }, `Tiếp: n = ${fmt(rounds[k].n)}`) : h('button', { type: 'button', class: 'quiet', onclick: () => { k = wrong = 0; ask(); } }, 'Làm lại từ đầu');
      say.append(h('table', { class: 'marks' }, h('thead', {}, h('tr', {}, h('th', {}, 'Kiểu'), h('th', {}, 'Số trường hợp'), h('th', {}, 'Trong 3 giây'))), h('tbody', {}, rows)), h('p', {}, h('strong', {}, miss ? `Lệch ${miss} chỗ. ` : 'Đúng cả bốn. '), why),
        k < rounds.length ? '' : h('div', {}, h('p', { class: 'remark' }, end), h('p', {}, wrong ? `Tổng cộng bạn đoán lệch ${wrong} chỗ.` : 'Bạn đoán đúng tất cả.')), go);
      go.focus({ preventScroll: true });
    }
    lab.replaceChildren(h('p', { class: 'q' }, `n = ${fmt(n)}. Kiểu vét cạn nào kịp trong 3 giây? Bấm chọn mọi kiểu mà bạn cho là kịp.`), h('div', { class: 'opts' }, btns), h('div', { class: 'row' }, check), say);
    if (k) btns[0].focus({ preventScroll: true });
  }
  box.append(lab); ask();
}
