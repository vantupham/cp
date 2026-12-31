export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v; // chỉ dùng với nội dung viết sẵn trong mã nguồn
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter(x => x != null && x !== false));
  return el;
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const RE = /(\/\/.*)|("[^"]*"|'[^']*')|(#\w+|\b(?:for|while|if|else|return|using|namespace|auto|break|continue|struct|const)\b)|(\b(?:int|long|bool|void|vector|map|pair|string|char|double)\b)|(\b\d+\b)/g;
const CLS = ['c', 's', 'k', 't', 'n'];
/** Khối code tĩnh trên nền bảng xanh, mỗi dòng một <li> để tô sáng được. */
export function codeBlock(src, label = 'Code C++') {
  const ol = h('ol', { class: 'code', 'aria-label': label, tabindex: '0' });
  for (const line of src.trim().split('\n')) {
    let out = '', last = 0;
    for (const m of line.matchAll(RE)) {
      const i = CLS.findIndex((_, j) => m[j + 1] != null);
      out += esc(line.slice(last, m.index)) + `<span class="${CLS[i]}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    ol.append(h('li', { html: (out + esc(line.slice(last))) || ' ' }));
  }
  return ol;
}
export const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
