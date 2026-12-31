// Kiểm tra nội dung: node tests/kiem-tra.mjs (cần g++). Code hiển thị phải cho kết quả y hệt bản JS, đáp án phải khớp vét cạn.
import { levels, miniLevel } from '../js/data/levels.js';
import { solve, solution, makeTests } from '../js/data/problem.js';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join } from 'node:path';
const dir = mkdtempSync(join(tmpdir(), 'nrc-')), R = (l, h) => l + Math.floor(Math.random() * (h - l + 1)), arr = (n, l, h) => Array.from({ length: n }, () => R(l, h));
let bad = 0; const check = (ok, msg) => { if (!ok) { bad++; console.log('SAI', msg); } };
function build(name, src) { const f = join(dir, name); writeFileSync(f + '.cpp', src); execFileSync('g++', ['-O2', '-std=c++17', f + '.cpp', '-o', f]); return i => execFileSync(f, { input: i }).toString().trim(); }
const wrap = b => `#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n${b}\n}`;
const gen = {
  'so-lon-nhat': () => ({ a: arr(R(1, 10), -100, R(-50, 100)) }),
  'doi-tien': () => ({ c: [...new Set([1, ...arr(R(0, 5), 1, 50)])], S: R(1, 200) }),
  'chon-hoat-dong': () => ({ v: Array.from({ length: R(1, 8) }, () => { const s = R(0, 23); return [s, R(s + 1, Math.min(24, s + 8))]; }) }),
  'thieu-so-0': () => ({ a: arr(R(1, 8), -4, 4), K: R(-5, 5) })
};
const brute = {
  'so-lon-nhat': ({ a }) => [...a].sort((x, y) => y - x)[0],
  'doi-tien': ({ c, S }) => { let k = 0, cur = new Set([0]); while (!cur.has(S)) { k++; const n = new Set(); for (const s of cur) for (const x of c) if (s + x <= S) n.add(s + x); cur = n; } return k; },
  'chon-hoat-dong': ({ v }) => { let b = 0; for (let m = 0; m < 1 << v.length; m++) { const s = v.filter((_, i) => m >> i & 1); if (s.every((x, i) => s.every((y, j) => j <= i || x[1] <= y[0] || y[1] <= x[0]))) b = Math.max(b, s.length); } return b; },
  'thieu-so-0': ({ a, K }) => slow(a, K)
};
const slow = (a, K) => { let r = 0; for (let i = 0; i < a.length; i++) for (let j = i, s = 0; j < a.length; j++) { s += a[j]; if (s === K) r++; } return r; };
for (const l of [...levels, miniLevel]) {
  const exe = build(l.id, wrap(l.cpp)); let broke = 0, min = 99;
  for (let i = 0; i < 1500; i++) { const p = gen[l.id](); const w = l.wrong(p), r = l.right(p);
    if (i < 400) check(exe(l.stdin(p)) === String(w), l.id + ' cpp != js ' + JSON.stringify(p));
    check(r === brute[l.id](p), l.id + ' đáp án ' + JSON.stringify(p)); if (w !== r) { broke++; min = Math.min(min, l.size(p)); } }
  const d = l.parse(Object.fromEntries(l.fields.map(f => [f.key, f.value]))); check(!d.error && l.wrong(d) === l.right(d), l.id + ': input mặc định phải để code chạy đúng');
  check(min === l.par, `${l.id}: par ${l.par}, tìm được ${min}`); console.log(l.id, 'bẻ được', broke, '/1500, nhỏ nhất', min);
}
for (let i = 0; i < 2000; i++) { const a = arr(R(1, 12), -3, 3), K = R(-4, 4); check(solve(a, K) === slow(a, K), 'solve'); }
const best = build('loi-giai', solution); for (const [i, t] of makeTests().entries()) { check(best(t.stdin) === t.want, 'lời giải mẫu, test ' + (i + 1)); if (t.a.length <= 5000) check(String(slow(t.a, t.K)) === t.want, 'test ' + (i + 1)); }
console.log(bad ? bad + ' lỗi' : 'Tất cả đều đúng'); process.exit(bad ? 1 : 0);
