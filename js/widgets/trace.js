import { h, codeBlock } from '../dom.js';
const remark = t => h('p', { class: 'remark' }, t);

/**
 * Chạy code từng dòng trên một dãy, đoán giá trị biến trước khi xem. Dùng được cho mọi bài duyệt một dãy.
 * parse(chuỗi): mảng số, hoặc chuỗi báo lỗi.
 * steps(mảng): [{ lines, i, vars, name, value, choices, why }], vars là giá trị các biến trước khi chạy lines,
 *   name và value là biến được hỏi và giá trị của nó sau khi chạy.
 * end(mảng): câu kết.
 */
export function trace(box, { code: src, label, value, parse, steps, end }) {
  const input = h('input', { type: 'text', id: 'chay-day', autocomplete: 'off' }); input.value = value;
  const err = h('p', { class: 'err', role: 'alert' }), code = codeBlock(src, 'Code đang chạy'), view = h('div', { class: 'scope-view' }), ask = h('div', { class: 'ask', 'aria-live': 'polite' });
  let a, list, k, wrong;
  function start() {
    const v = parse(input.value.replace(/[−–]/g, '-'));
    if (typeof v === 'string') { err.textContent = v; return; }
    err.textContent = ''; a = v; list = steps(a); k = 0; wrong = 0; show();
  }
  function show(msg) {
    const s = list[k], last = list[list.length - 1], vars = s ? s.vars : { ...last.vars, [last.name]: last.value };
    [...code.children].forEach((li, j) => li.classList.toggle('hot', !!s && s.lines.includes(j)));
    view.replaceChildren(
      h('div', { class: 'cells still' }, a.map((x, j) => h('span', { class: 'cell' + (s && j === s.i ? ' sel' : !s || j < s.i ? ' past' : '') }, String(x)))),
      h('dl', { class: 'vars stack' }, Object.entries({ ...(s ? { i: s.i } : {}), ...vars }).map(([n, v]) => h('div', {}, h('dt', {}, n), h('dd', {}, String(v))))));
    ask.replaceChildren(...(msg || []));
    if (!s) return ask.append(remark(end(a)), h('p', {}, wrong ? `Bạn đoán lệch ${wrong} lần. Chạy lại với một dãy khác xem sao.` : 'Bạn đoán đúng mọi bước. Thử một dãy lạ hơn.'));
    ask.append(h('p', { class: 'q' }, `Sau khi chạy dòng đang tô, ${s.name} bằng mấy?`), h('div', { class: 'opts' }, s.choices.map(c => h('button', { type: 'button', class: 'opt', onclick: () => {
      const right = c === s.value; if (!right) wrong++;
      k++; show([h('p', {}, h('strong', {}, right ? `Đúng, ${s.name} = ${s.value}. ` : `Chưa phải, ${s.name} = ${s.value}. `), s.why)]);
      const b = ask.querySelector('button'); b && b.focus({ preventScroll: true });
    } }, String(c)))));
  }
  box.append(h('form', { class: 'fields', novalidate: true, onsubmit: e => { e.preventDefault(); start(); } },
    h('div', { class: 'field' }, h('label', { for: 'chay-day' }, label), input), h('button', { type: 'submit' }, 'Chạy lại từ đầu')), err,
    h('div', { class: 'scope' }, h('div', { class: 'board' }, code), h('div', {}, view, ask)));
  start();
}
