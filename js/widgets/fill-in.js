import { h } from '../dom.js';

/** Học sinh tự tính rồi điền. rows: [{label, answer, hint}]. Gọi done() khi đúng hết. */
export function fillIn(box, { intro, rows, end }, done = () => {}) {
  const say = h('div', { 'aria-live': 'polite' });
  const inputs = rows.map((r, i) => h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', id: `dien-${i + 1}` }));
  const check = e => {
    e.preventDefault();
    const got = inputs.map(x => x.value.replace(/[\s.,]/g, '')), bad = rows.findIndex((r, i) => got[i] !== String(r.answer));
    if (bad < 0) { say.replaceChildren(h('p', { class: 'remark' }, end)); done(); return; }
    say.replaceChildren(h('p', { class: 'err' }, got[bad] === '' ? `Còn thiếu: ${rows[bad].label}.` : `${rows[bad].label}: chưa đúng. ${rows[bad].hint}`)); inputs[bad].focus();
  };
  box.append(h('p', {}, intro), h('form', { novalidate: true, onsubmit: check },
    h('div', { class: 'fields' }, rows.map((r, i) => h('div', { class: 'field small' }, h('label', { for: `dien-${i + 1}` }, r.label), inputs[i]))),
    h('div', { class: 'row' }, h('button', { type: 'submit' }, 'Kiểm tra'))), say);
}
