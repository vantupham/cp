// Phần dùng chung khi soạn bài luyện.
const VIET = '    // Viết phần của bạn ở đây\n\n\n';
/** Khung code. doc là phần đọc input viết sẵn, bỏ trống nếu học sinh tự đọc. */
export const khung = (doc = '') => `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n${doc ? doc + '\n' : ''}${VIET}}\n`;
export const mau = (starter, code) => starter.replace(VIET, code + '\n');
/** ds() trả về các test có trường doc là input. */
export const tests = (ds, solve) => () => ds().map(t => ({ ...t, stdin: t.doc, want: String(solve(t)) }));
export const io = (input, output, vao, ra) => `<div class="io"><div><h2>Input</h2><p>${input}</p><pre>${vao}</pre></div>
    <div><h2>Output</h2><p>${output}</p><pre>${ra}</pre></div></div>`;
