import { h, codeBlock } from '../dom.js';
const remark = t => h('p', { class: 'remark' }, t);

/** Xem tổng tiền tố và map chạy từng bước. lines: dòng của code được tô cho 5 pha. */
export function prefixScope(box, { code: src, lines, a: a0, K: k0 }) {
  const input = h('input', { type: 'text', id: 'sc-a', autocomplete: 'off' }), kIn = h('input', { type: 'text', id: 'sc-k', autocomplete: 'off' });
  input.value = a0; kIn.value = k0;
  const err = h('p', { class: 'err', role: 'alert' }), code = codeBlock(src, 'Code đang chạy'), view = h('div', { class: 'scope-view' }), ask = h('div', { class: 'ask', 'aria-live': 'polite' });
  let a, K, i, phase, sum, ans, cnt, P;
  function start() {
    const v = input.value.replace(/[−–]/g, '-').trim().split(/[\s,;]+/).filter(Boolean), k = kIn.value.replace(/[−–]/g, '-').trim();
    if (!v.length || v.length > 8 || ![...v, k].every(x => /^-?\d{1,3}$/.test(x))) { err.textContent = 'Nhập 1 đến 8 số nguyên, mỗi số tối đa 3 chữ số, và một số K.'; return; }
    err.textContent = ''; a = v.map(Number); K = +k; i = 0; phase = 0; sum = 0; ans = 0; cnt = new Map([[0, 1]]); P = [0]; show();
  }
  function show(msg) {
    const end = i >= a.length;
    [...code.children].forEach((li, j) => li.classList.toggle('hot', !end && j === lines[phase]));
    const need = sum - K;
    view.replaceChildren(
      h('div', { class: 'cells still' }, a.map((x, j) => h('span', { class: 'cell' + (j === i && phase > 0 ? ' sel' : j < i || end ? ' past' : '') }, String(x)))),
      h('dl', { class: 'vars' }, [['sum', sum], ['sum − K', phase >= 2 ? need : '…'], ['ans', ans]].map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, String(v))))),
      h('div', { class: 'map' }, h('p', {}, 'cnt: giá trị tiền tố và số lần đã gặp'), h('div', { class: 'cards' }, [...cnt].sort((x, y) => x[0] - y[0]).map(([k, v]) => h('span', { class: 'kv' + (phase >= 2 && !end && k === need ? ' hit' : '') }, h('b', {}, String(k)), ` × ${v}`)))));
    ask.replaceChildren();
    if (msg) ask.append(msg);
    if (end) return ask.append(remark(`Xong. Có ${ans} đoạn có tổng ${K}.`), h('p', {}, 'Đổi dãy hoặc K ở trên rồi chạy lại để kiểm tra dự đoán của bạn.'));
    const step = t => h('button', { type: 'button', class: 'second', onclick: next }, t);
    if (phase === 0) ask.append(h('p', {}, i ? 'Đọc số tiếp theo.' : 'cnt đã có sẵn 0 × 1: tiền tố rỗng, chưa lấy số nào.'), step(`Cộng ${a[i]} vào sum`));
    if (phase === 1) ask.append(h('p', {}, `sum giờ là ${sum}. Cần tìm trong cnt giá trị sum − K.`), step('Tính sum − K'));
    if (phase === 2) {
      const c = cnt.get(need) || 0, max = Math.max(3, c);
      ask.append(h('p', { class: 'q' }, `Đoán trước: ${need} đã xuất hiện mấy lần trong cnt?`), h('div', { class: 'opts' }, Array.from({ length: max + 1 }, (_, g) => h('button', { type: 'button', class: 'opt', onclick: () => { next(null, g === c ? h('p', {}, `Đúng, ${c} lần.`) : h('p', {}, `Không phải ${g}. Nhìn thẻ ${need} trong cnt: ${c ? c + ' lần' : 'chưa có thẻ nào, tức 0 lần'}.`)); } }, String(g)))));
    }
    if (phase === 3) ask.append(step(`Cộng ${cnt.get(need) || 0} vào ans`));
    if (phase === 4) ask.append(h('p', {}, `Ghi lại tiền tố vừa gặp để các số sau dùng.`), step(`Thêm ${sum} vào cnt`));
  }
  function next(_, msg) {
    if (phase === 0) sum += a[i];
    if (phase === 3) ans += cnt.get(sum - K) || 0;
    if (phase === 4) { cnt.set(sum, (cnt.get(sum) || 0) + 1); i++; phase = 0; } else phase++;
    show(msg); const b = ask.querySelector('button'); b && b.focus({ preventScroll: true });
  }
  box.append(h('form', { class: 'fields', novalidate: true, onsubmit: e => { e.preventDefault(); start(); } },
    h('div', { class: 'field' }, h('label', { for: 'sc-a' }, 'Dãy số'), input), h('div', { class: 'field small' }, h('label', { for: 'sc-k' }, 'Số K'), kIn), h('button', { type: 'submit' }, 'Chạy lại từ đầu')), err,
    h('div', { class: 'scope' }, h('div', { class: 'board' }, code), h('div', {}, view, ask)));
  start();
}
