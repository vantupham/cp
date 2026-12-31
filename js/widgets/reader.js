import { h, codeBlock } from '../dom.js';

const SPACE = /\s/;
/** Một lệnh đọc, bắt đầu từ vị trí pos. kind: 'cin' (times lần), 'getline', 'ignore'. */
export function read(s, pos, { kind, times = 1 }) {
  if (kind === 'ignore') return { value: s[pos] ?? '', pos: Math.min(pos + 1, s.length) };
  if (kind === 'getline') { const e = s.indexOf('\n', pos), end = e < 0 ? s.length : e; return { value: s.slice(pos, end), pos: Math.min(end + 1, s.length) }; }
  const got = [];
  while (times--) { while (pos < s.length && SPACE.test(s[pos])) pos++; const l = pos; while (pos < s.length && !SPACE.test(s[pos])) pos++; got.push(s.slice(l, pos)); }
  return { value: got.join(', '), pos };
}
const label = v => (v === '' ? 'chuỗi rỗng' : v === '\n' ? '⏎' : v === ' ' ? '␣' : v);

/**
 * Xem từng lệnh đọc lấy những ký tự nào của input, đoán trước rồi mới xem.
 * steps: [{ line, kind, times?, name, choices, why }], line là dòng code (đếm từ 0), giá trị đúng tự tính bằng read().
 */
export function reader(box, { input, code: src, steps, end }) {
  const code = codeBlock(src, 'Code đang chạy'), view = h('div', { class: 'stream' }), vars = h('dl', { class: 'vars stack' }), ask = h('div', { class: 'ask', 'aria-live': 'polite' });
  let k, pos, from, wrong, got;
  function start() { k = pos = from = wrong = 0; got = {}; show(); }
  function show(msg) {
    const s = steps[k];
    [...code.children].forEach((li, j) => li.classList.toggle('hot', !!s && j === s.line));
    const rows = [h('div', {})];
    [...input].forEach((c, i) => {
      rows[rows.length - 1].append(h('span', { class: 'ch' + (i === pos ? ' sel' : i >= from && i < pos ? ' good' : i < pos ? ' past' : '') }, c === '\n' ? '⏎' : c === ' ' ? '␣' : c));
      if (c === '\n' && i < input.length - 1) rows.push(h('div', {}));
    });
    view.replaceChildren(...rows);
    vars.replaceChildren(...Object.entries(got).map(([n, v]) => h('div', {}, h('dt', {}, n), h('dd', {}, label(v)))));
    ask.replaceChildren(...(msg || []));
    if (!s) return ask.append(h('p', { class: 'remark' }, end), h('p', {}, wrong ? `Bạn đoán lệch ${wrong} lần.` : 'Bạn đoán đúng mọi bước.'), h('button', { type: 'button', class: 'quiet', onclick: start }, 'Chạy lại từ đầu'));
    ask.append(h('p', { class: 'q' }, s.kind === 'ignore' ? 'Dòng đang tô bỏ qua ký tự nào?' : `Sau khi chạy dòng đang tô, ${s.name} bằng gì?`), h('div', { class: 'opts' }, s.choices.map(c => h('button', { type: 'button', class: 'opt', onclick: () => {
      const r = read(input, pos, s), right = c === r.value; if (!right) wrong++;
      from = pos; pos = r.pos; if (s.name) got[s.name] = r.value; k++;
      show([h('p', {}, h('strong', {}, `${right ? 'Đúng' : 'Chưa phải'}, ${s.name ? s.name + ' = ' : 'ký tự đó là '}${label(r.value)}. `), s.why)]);
      const b = ask.querySelector('button'); b && b.focus({ preventScroll: true });
    } }, label(c)))));
  }
  box.append(h('p', { class: 'rules' }, '⏎ là dấu xuống dòng, ␣ là dấu cách. Ô vàng là ký tự sẽ đọc tiếp, ô xanh là phần lệnh vừa rồi đã đi qua.'),
    h('div', { class: 'scope' }, h('div', { class: 'board' }, code), h('div', {}, view, vars, ask)));
  start();
}
