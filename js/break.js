// Trò Bẻ Code: học sinh nhập input làm chương trình sai.
import { h, codeBlock, fmt } from './dom.js';
import * as store from './store.js';

function timeline({ v, wrong, right }, judged) {
  const row = (title, on) => h('div', { class: 'tl' }, h('p', {}, title),
    h('div', { class: 'tl-grid' }, v.map(([s, e], i) => h('div', { class: 'tl-bar' + (on ? (on.includes(i) ? ' on' : ' off') : ''), style: `grid-column:${s + 1}/${e + 1};grid-row:${i + 1}` }, `${s}–${e}`))), h('div', { class: 'hours', 'aria-hidden': 'true' }, [0, 6, 12, 18, 24].map(x => h('span', {}, x + 'h'))));
  return judged ? [row(`Code chọn ${wrong.length} hoạt động`, wrong), row(`Có thể chọn ${right.length} hoạt động`, right)] : row('Lịch bạn đang nhập', null);
}

export function mountBreak(root, level, { onBroken, next } = {}) {
  let tries = 0, hint = 0;
  const amount = level.amount || (s => `${fmt(s)} ${level.unit}`);
  const saved = store.get().broken[level.id];
  const inputs = {}, live = h('div', { class: 'live' }), err = h('p', { class: 'err', role: 'alert' }), result = h('div', { class: 'result', 'aria-live': 'polite' });
  const values = () => Object.fromEntries(level.fields.map(f => [f.key, inputs[f.key].value.replace(/[−–]/g, '-')]));
  const preview = () => { const p = level.parse(values()); err.textContent = ''; if (level.timeline) live.replaceChildren(...[p.error ? '' : timeline(level.timeline(p))].flat()); };

  const fields = level.fields.map(f => {
    const id = `${level.id}-${f.key}`;
    const el = inputs[f.key] = f.lines ? h('textarea', { id, rows: 5, spellcheck: 'false' }) : h('input', { id, type: 'text', autocomplete: 'off', spellcheck: 'false' });
    el.value = f.value; el.addEventListener('input', preview);
    return h('div', { class: 'field' + (f.small ? ' small' : '') }, h('label', { for: id }, f.label), el);
  });
  const hintBox = h('ol', { class: 'hints' });
  const hintBtn = h('button', { type: 'button', class: 'quiet', onclick: () => { hintBox.append(h('li', {}, level.hints[hint++])); if (hint >= level.hints.length) hintBtn.remove(); else hintBtn.textContent = `Gợi ý thêm (còn ${level.hints.length - hint})`; } }, 'Cho mình một gợi ý');

  const submit = e => {
    e.preventDefault();
    const p = level.parse(values());
    if (p.error) { err.textContent = p.error; result.replaceChildren(); return; }
    err.textContent = ''; tries++;
    const w = level.wrong(p), r = level.right(p), size = level.size(p), broke = w !== r;
    const compare = h('dl', { class: 'versus' }, h('div', { class: broke ? 'bad' : '' }, h('dt', {}, 'Code in ra'), h('dd', {}, String(w))), h('div', {}, h('dt', {}, 'Đáp án đúng'), h('dd', {}, String(r))));
    if (level.timeline) live.replaceChildren(...timeline(level.timeline(p), true));
    const extra = level.detail ? h('ul', { class: 'plain' }, level.detail(p).map(x => h('li', {}, x))) : null;
    if (!broke) {
      result.replaceChildren(compare, extra || '', h('p', { class: 'remark' }, tries === 1 ? 'Code vẫn đúng ở đây. Thử một input lạ hơn.' : tries < 4 ? 'Vẫn đúng. Hãy đọc lại từng dòng và tìm chỗ code tự giả định điều gì đó.' : 'Vẫn đúng. Có thể mở thêm một gợi ý.'));
      return;
    }
    const old = store.get().broken[level.id], best = old ? Math.min(old.size, size) : size;
    store.set({ broken: { ...store.get().broken, [level.id]: { size: best, sign: level.sign, title: level.title } } });
    result.replaceChildren(compare, extra || '',
      h('p', { class: 'remark' }, `Bẻ được rồi, sau ${tries} lần thử!`),
      h('p', {}, h('strong', {}, 'Vì sao sai. '), level.why), h('p', {}, h('strong', {}, 'Cách sửa. '), level.fix),
      h('p', {}, size > level.par ? `Bạn dùng ${amount(size)}. Thử thách thêm: bẻ bằng ${amount(level.par)}.` : `Phản ví dụ gọn nhất có thể: ${amount(size)}.`),
      next ? next() : '');
    onBroken && onBroken();
  };
  root.replaceChildren(h('div', { class: 'break' },
    h('div', { class: 'board' }, codeBlock(level.cpp, 'Code có lỗi')),
    h('form', { class: 'bench', onsubmit: submit, novalidate: true },
      h('p', { class: 'task' }, level.task), h('p', { class: 'rules' }, level.rules + '.'),
      saved ? h('p', { class: 'rules' }, `Bạn đã bẻ màn này. Gọn nhất: ${amount(saved.size)}.`) : null,
      h('div', { class: 'fields' }, fields), err, live,
      h('div', { class: 'row' }, h('button', { type: 'submit' }, 'Chạy thử'), hintBtn), hintBox, result)));
  preview();
}
