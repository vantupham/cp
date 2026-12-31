import { h, codeBlock, fmt } from '../dom.js';
const INT = 2147483647;
const remark = (t, bad) => h('p', { class: 'remark' + (bad ? ' bad' : '') }, t);

/** Ba cách nhân hai số int rồi cất vào long long. Đoán kết quả trước, xem kiểu của từng bước sau. */
export function castSteps(box, { a: a0, b: b0 }) {
  const ia = h('input', { type: 'text', inputmode: 'numeric', id: 'ep-a', autocomplete: 'off' }), ib = h('input', { type: 'text', inputmode: 'numeric', id: 'ep-b', autocomplete: 'off' });
  ia.value = a0; ib.value = b0;
  const err = h('p', { class: 'err', role: 'alert' }), board = h('div', { class: 'board' }), view = h('div', { class: 'scope-view' }), ask = h('div', { class: 'ask', 'aria-live': 'polite' });
  let a, b, i, got;
  const EXPR = [['x', 'a * b'], ['y', '(long long)(a * b)'], ['z', '(long long)a * b']];
  function start() {
    const v = [ia, ib].map(x => x.value.trim());
    if (!v.every(x => /^\d{1,7}$/.test(x) && +x >= 1 && +x <= 1e6)) { err.textContent = 'a và b là số nguyên từ 1 đến 1000000, viết liền không dấu chấm.'; return; }
    err.textContent = ''; [a, b] = v.map(Number); i = 0; got = [];
    board.replaceChildren(codeBlock([`int a = ${a}, b = ${b};`, ...EXPR.map(([n, e]) => `long long ${n} = ${e};`)].join('\n'), 'Code đang chạy')); show();
  }
  function show(msg) {
    const real = a * b, low = Math.imul(a, b), fits = real <= INT;
    [...board.querySelectorAll('li')].forEach((li, j) => li.classList.toggle('hot', j === i + 1));
    view.replaceChildren(h('dl', { class: 'vars stack' }, EXPR.map(([n], j) => h('div', {}, h('dt', {}, n), h('dd', {}, j < i ? fmt(got[j]) : '…')))));
    ask.replaceChildren(...(msg || []));
    if (i === EXPR.length) return ask.append(remark(fits ? 'Lần này cả ba đều đúng, vì a × b vừa int.' : 'Chỉ z đúng. Máy không hề báo lỗi ở x và y.'), h('p', {}, fits ? 'Đó là lý do code sai vẫn qua được test nhỏ. Thử lại với a và b lớn hơn.' : 'Thử lại với a và b nhỏ để xem khi nào cả ba giống nhau.'));
    const right = i === 2 || fits, val = right ? real : low;
    const answer = guess => {
      got.push(val);
      const how = i === 0 ? 'a và b đều là int nên phép nhân làm bằng 32 bit.' : i === 1 ? 'Ngoặc được tính trước, vẫn là int × int. Ép kiểu lúc này đã muộn.' : 'a thành 64 bit trước, b được đổi theo, nên phép nhân làm bằng 64 bit.';
      const end = right ? `Kết quả ${fmt(real)} chứa vừa.` : `Kết quả thật ${fmt(real)} không vừa, máy chỉ giữ lại 32 bit cuối: ${fmt(low)}.`;
      i++; show([h('p', {}, h('strong', {}, guess === right ? 'Đoán đúng. ' : 'Chưa phải. '), how + ' ' + end)]);
      const f = ask.querySelector('button'); f && f.focus({ preventScroll: true });
    };
    ask.append(h('p', { class: 'q' }, `Đoán trước: ${EXPR[i][0]} có bằng ${fmt(real)} không?`), h('div', { class: 'opts' },
      h('button', { type: 'button', class: 'opt', onclick: () => answer(true) }, `Có, đúng ${fmt(real)}`), h('button', { type: 'button', class: 'opt', onclick: () => answer(false) }, 'Không, ra một số khác')));
  }
  box.append(h('form', { class: 'fields', novalidate: true, onsubmit: e => { e.preventDefault(); start(); } },
    h('div', { class: 'field small' }, h('label', { for: 'ep-a' }, 'a'), ia), h('div', { class: 'field small' }, h('label', { for: 'ep-b' }, 'b'), ib), h('button', { type: 'submit' }, 'Chạy lại từ đầu')), err,
    h('div', { class: 'scope' }, board, h('div', {}, view, ask)));
  start();
}
