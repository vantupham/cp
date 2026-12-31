// Kiểm tra nội dung: node tests/kiem-tra.mjs (cần g++). Code hiển thị phải cho kết quả y hệt bản JS, đáp án phải khớp vét cạn.
import { levels } from '../js/data/levels.js';
import { lessons } from '../js/data/lessons/index.js';
import { stages } from '../js/data/stages.js';
import { solve } from '../js/data/lessons/doan-con-tong-k.js';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join } from 'node:path';
const dir = mkdtempSync(join(tmpdir(), 'nrc-')), R = (l, h) => l + Math.floor(Math.random() * (h - l + 1)), arr = (n, l, h) => Array.from({ length: n }, () => R(l, h));
let bad = 0; const check = (ok, msg) => { if (!ok) { bad++; console.log('SAI', msg); } };
// g++ trên macOS thực ra là clang, không có bits/stdc++.h: tự tạo bản thay thế trong thư mục tạm.
const INC = [];
try { execFileSync('g++', ['-std=c++17', '-fsyntax-only', '-x', 'c++', '-'], { input: '#include <bits/stdc++.h>\n', stdio: 'pipe' }); }
catch {
  mkdirSync(join(dir, 'inc', 'bits'), { recursive: true }); INC.push('-I', join(dir, 'inc'));
  writeFileSync(join(dir, 'inc', 'bits', 'stdc++.h'), ('algorithm array bitset cassert cctype chrono climits cmath cstdint cstdio cstdlib cstring deque functional iomanip iostream ' +
    'iterator limits list map memory numeric queue random set sstream stack string tuple type_traits unordered_map unordered_set utility vector').split(' ').map(x => `#include <${x}>\n`).join(''));
}
function build(name, src) { const f = join(dir, name); writeFileSync(f + '.cpp', src); execFileSync('g++', ['-O2', '-std=c++17', ...INC, f + '.cpp', '-o', f]); return i => execFileSync(f, { input: i }).toString().trim(); }
const wrap = b => `#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n${b}\n}`;
const gen = {
  'so-lon-nhat': () => ({ a: arr(R(1, 10), -100, R(-50, 100)) }),
  'doi-tien': () => ({ c: [...new Set([1, ...arr(R(0, 5), 1, 50)])], S: R(1, 200) }),
  // Một phần ba là hai hoạt động nối nhau và một cái ngắn đè lên chỗ nối, vì sinh ngẫu nhiên hiếm khi gặp phản ví dụ nhỏ nhất.
  'chon-hoat-dong': () => R(0, 2) === 0 ? (m => ({ v: [[m - R(1, 4), m], [m, m + R(1, 4)], [m - 1, m + 1]] }))(R(4, 20)) : ({ v: Array.from({ length: R(1, 8) }, () => { const s = R(0, 23); return [s, R(s + 1, Math.min(24, s + 8))]; }) }),
  'thieu-so-0': () => ({ a: arr(R(1, 8), -4, 4), K: R(-5, 5) })
};
const brute = {
  'so-lon-nhat': ({ a }) => [...a].sort((x, y) => y - x)[0],
  'doi-tien': ({ c, S }) => { let k = 0, cur = new Set([0]); while (!cur.has(S)) { k++; const n = new Set(); for (const s of cur) for (const x of c) if (s + x <= S) n.add(s + x); cur = n; } return k; },
  'chon-hoat-dong': ({ v }) => { let b = 0; for (let m = 0; m < 1 << v.length; m++) { const s = v.filter((_, i) => m >> i & 1); if (s.every((x, i) => s.every((y, j) => j <= i || x[1] <= y[0] || y[1] <= x[0]))) b = Math.max(b, s.length); } return b; },
  'thieu-so-0': ({ a, K }) => slow(a, K)
};
for (const [ten, ds] of [['chặng', stages], ['bài học', lessons], ['màn', levels]]) check(new Set(ds.map(x => x.id)).size === ds.length, ten + ': id bị trùng');
for (const x of [...lessons, ...levels]) check(stages.some(s => s.id === x.stage), x.id + ': stage không có trong stages.js');
for (const l of lessons) check(l.summary, l.id + ': thiếu summary');
const slow = (a, K) => { let r = 0; for (let i = 0; i < a.length; i++) for (let j = i, s = 0; j < a.length; j++) { s += a[j]; if (s === K) r++; } return r; };
// Mỗi bài học cần một vét cạn: nhận test, trả về đáp án, hoặc null nếu test quá lớn.
const slowLesson = { 'doan-con-tong-k': t => t.a.length <= 5000 ? slow(t.a, t.K) : null };
const loaded = [];
for (const e of lessons) { const { lesson } = await e.load(); check(lesson.id === e.id && lesson.title === e.title, e.id + ': id, title phải khớp với index.js'); check(slowLesson[e.id], e.id + ': thiếu vét cạn trong slowLesson'); loaded.push(lesson); }
for (const l of [...levels, ...loaded.map(x => x.review.level)]) {
  const exe = build(l.id, wrap(l.cpp)); let broke = 0, min = 99;
  for (let i = 0; i < 1500; i++) { const p = gen[l.id](); const w = l.wrong(p), r = l.right(p);
    if (i < 400) check(exe(l.stdin(p)) === String(w), l.id + ' cpp != js ' + JSON.stringify(p));
    check(r === brute[l.id](p), l.id + ' đáp án ' + JSON.stringify(p)); if (w !== r) { broke++; min = Math.min(min, l.size(p)); } }
  const d = l.parse(Object.fromEntries(l.fields.map(f => [f.key, f.value]))); check(!d.error && l.wrong(d) === l.right(d), l.id + ': input mặc định phải để code chạy đúng');
  check(min === l.par, `${l.id}: par ${l.par}, tìm được ${min}`); console.log(l.id, 'bẻ được', broke, '/1500, nhỏ nhất', min);
}
for (let i = 0; i < 2000; i++) { const a = arr(R(1, 12), -3, 3), K = R(-4, 4); check(solve(a, K) === slow(a, K), 'solve'); }
for (const { id, problem: { solution, makeTests, sample } } of loaded) {
  const best = build('loi-giai-' + id, solution); let n = 0;
  check(best(sample.stdin) === sample.want, id + ': ví dụ trong đề');
  for (const [i, t] of makeTests().entries()) { n++; check(best(t.stdin) === t.want, `${id}: lời giải mẫu, test ${i + 1}`); const b = slowLesson[id]?.(t); if (b != null) check(String(b) === t.want, `${id}: đáp án test ${i + 1}`); }
  console.log(id, 'lời giải mẫu đã qua', n, 'test');
}
console.log(bad ? bad + ' lỗi' : 'Tất cả đều đúng'); process.exit(bad ? 1 : 0);
