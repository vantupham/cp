// Kiểm tra nội dung: node tests/kiem-tra.mjs (cần g++). Code hiển thị phải cho kết quả y hệt bản JS, đáp án phải khớp vét cạn.
import { levels } from '../js/data/levels.js';
import { lessons } from '../js/data/lessons/index.js';
import { stages } from '../js/data/stages.js';
import { same, firstDiff } from '../js/compare.js';
import { read, reader } from '../js/widgets/reader.js';
import { changedLines, pickable } from '../js/challenge.js';
import { partId } from '../js/next.js';
import { growth, GROW } from '../js/widgets/growth.js';
import { KINDS, inTime } from '../js/widgets/cases.js';
import { cards } from '../js/data/cards.js';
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
// -fwrapv: màn về tràn số cần số tràn quay vòng 32 bit, giống bản JS.
function build(name, src) { const f = join(dir, name); writeFileSync(f + '.cpp', src); execFileSync('g++', ['-O2', '-std=c++17', '-fwrapv', ...INC, f + '.cpp', '-o', f]); return i => execFileSync(f, { input: i }).toString().trim(); }
const wrap = b => `#include <bits/stdc++.h>\nusing namespace std;\nint main(){\n${b}\n}`;
const gen = {
  'so-lon-nhat': () => ({ a: arr(R(1, 10), -100, R(-50, 100)) }),
  'doi-tien': () => ({ c: [...new Set([1, ...arr(R(0, 5), 1, 50)])], S: R(1, 200) }),
  // Một phần ba là hai hoạt động nối nhau và một cái ngắn đè lên chỗ nối, vì sinh ngẫu nhiên hiếm khi gặp phản ví dụ nhỏ nhất.
  'chon-hoat-dong': () => R(0, 2) === 0 ? (m => ({ v: [[m - R(1, 4), m], [m, m + R(1, 4)], [m - 1, m + 1]] }))(R(4, 20)) : ({ v: Array.from({ length: R(1, 8) }, () => { const s = R(0, 23); return [s, R(s + 1, Math.min(24, s + 8))]; }) }),
  'dem-so-le': () => ({ a: arr(R(1, 10), R(0, 1) ? -100 : 0, 100) }),
  'so-lon-nhi': () => ({ a: arr(R(2, 10), -100, R(-90, 100)) }),
  'dem-tu': () => { let s; do s = Array.from({ length: R(1, 12) }, () => 'ab  '[R(0, 3)]).join(''); while (!s.trim()); return { s }; },
  // Một nửa là hai dãy rất ngắn, vì sinh ngẫu nhiên hiếm khi gặp phản ví dụ nhỏ nhất.
  'co-so-am': () => { if (R(0, 1)) return { v: [arr(R(1, 2), -1, 1), arr(R(1, 2), -1, 1)] }; const m = R(0, 1) ? 2 : 100; return { v: Array.from({ length: R(1, 5) }, () => arr(R(1, 6), -m, m)) }; },
  'ignore-mot-lan': () => ({ v: Array.from({ length: R(1, 5) }, () => [['An', 'Lê Chi', 'Bình', 'inf', 'e Đỗ Hà'][R(0, 4)], R(0, 100)]) }),
  'quen-hinh-vuong': () => ({ S: R(0, 1) ? R(1, 40) : R(1, 10000) }),
  'so-nguyen-to': () => ({ n: R(0, 1) ? R(2, 130) : R(2, 2000) }),
  // Một nửa là dãy giảm dần, vì sinh ngẫu nhiên hiếm khi gặp trường hợp xấu nhất.
  'sap-xep-chen': () => { const a = arr(R(1, 10), -100, 100); return { a: R(0, 1) ? a.sort((x, y) => y - x) : a }; },
  'quen-chia-het': () => ({ n: R(0, 1) ? R(1, 6) : R(1, 100), m: R(0, 1) ? R(1, 20) : R(1, 500) }),
  'dem-bo-ba': () => { const m = R(0, 1) ? 3 : 20; return { a: arr(R(3, 10), -m, m), S: R(-m, m) }; },
  'chia-hai-phan': () => ({ v: arr(R(1, 8), 1, R(0, 1) ? 4 : 50) }),
  'quen-sap-xep': () => ({ a: arr(R(2, 10), 1, R(0, 1) ? 12 : 200) }),
  'xep-nhu-chu': () => ({ a: arr(R(1, 8), 0, [20, 200, 1000][R(0, 2)]) }),
  'ai-dung-dau': () => ({ a: arr(R(1, 8), 0, R(0, 1) ? 5 : 100) }),
  'quen-cuoi-day': () => ({ a: arr(R(1, 10), 30, 40) }),
  'trung-binh': () => ({ a: arr(R(1, 10), R(0, 1) ? 0 : 5e8, R(0, 1) ? 1e9 : 6e8) }),
  // Một nửa nằm sát ngưỡng, để tìm được đúng n nhỏ nhất.
  'bat-tay': () => ({ n: R(0, 1) ? R(1, 60000) : R(46330, 46350) }),
  'quen-ep-kieu': () => { const m = [1000, 60000, 1e6][R(0, 2)]; return { v: Array.from({ length: R(1, 5) }, () => [R(1, m), R(1, m)]) }; },
  'thieu-so-0': () => ({ a: arr(R(1, 8), -4, 4), K: R(-5, 5) })
};
const brute = {
  'dem-so-le': ({ a }) => a.filter(x => [1, 3, 5, 7, 9].includes(Math.abs(x) - 10 * Math.floor(Math.abs(x) / 10))).length,
  'so-lon-nhi': ({ a }) => { const m = Math.max(...a), b = [...a]; b.splice(b.indexOf(m), 1); return Math.max(...b); },
  'dem-tu': ({ s }) => (s.match(/[^ ]+/g) || []).length,
  'co-so-am': ({ v }) => v.map(a => (Math.min(...a) < 0 ? 'CO' : 'KHONG')).join(' '),
  'ignore-mot-lan': ({ v }) => v.find(x => x[1] === Math.max(...v.map(y => y[1])))[0],
  'quen-hinh-vuong': ({ S }) => chuVi(S),
  'so-nguyen-to': ({ n }) => { let u = 0; for (let i = 1; i <= n; i++) if (n % i === 0) u++; return u === 2 ? 'CO' : 'KHONG'; },
  'sap-xep-chen': ({ a }) => { const b = [...a], r = []; while (b.length) r.push(...b.splice(b.indexOf(Math.min(...b)), 1)); return r.join(' '); },
  'quen-chia-het': t => trau(t),
  // Xét mọi tập con có đúng ba phần tử.
  'dem-bo-ba': ({ a, S }) => { let r = 0; for (let m = 0; m < 1 << a.length; m++) { const b = a.filter((_, i) => m >> i & 1); if (b.length === 3 && b[0] + b[1] + b[2] === S) r++; } return r; },
  // Tập các tổng có thể tạo được, thêm dần từng gói.
  'chia-hai-phan': ({ v }) => { let s = new Set([0]); const t = v.reduce((a, b) => a + b); for (const x of v) s = new Set([...s, ...[...s].map(y => y + x)]); return Math.min(...[...s].map(y => Math.abs(t - 2 * y))); },
  'quen-sap-xep': ({ a }) => ganNhat(a),
  // Lấy dần số nhỏ nhất.
  'xep-nhu-chu': ({ a }) => brute['sap-xep-chen']({ a }),
  // Duyệt từ điểm 100 xuống 0, mỗi mức điểm gọi các bạn theo số thứ tự.
  'ai-dung-dau': ({ a }) => { const r = []; for (let d = 100; d >= 0; d--) a.forEach((x, i) => { if (x === d) r.push(i + 1); }); return r.join(' '); },
  'quen-cuoi-day': ({ a }) => dotNong(a),
  'trung-binh': ({ a }) => Number(a.reduce((s, x) => s + BigInt(x), 0n) / BigInt(a.length)),
  'bat-tay': ({ n }) => { let r = 0; for (let i = 1; i < n; i++) r += i; return r; },
  'quen-ep-kieu': ({ v }) => Number(v.reduce((s, [a, b]) => s + BigInt(a) * BigInt(b), 0n)),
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
const mulmod = (a, b, m) => { let r = 0n; for (a %= m; b; b >>= 1n) { if (b & 1n) r = (r + a) % m; a = a * 2n % m; } return r; };
const soSanh = (a, b, c, d) => { const x = a / b, y = c / d; if (x !== y) return x < y ? '<' : '>'; const p = a % b, q = c % d; if (!p || !q) return p ? '>' : q ? '<' : '='; return soSanh(d, q, b, p); }; // so phần nguyên, rồi nghịch đảo phần dư
// Xét mọi đoạn, từ dài đến ngắn.
const dotNong = a => { for (let d = a.length; d > 0; d--) for (let l = 0; l + d <= a.length; l++) { let ok = true; for (let i = l; ok && i < l + d; i++) ok = a[i] >= 35; if (ok) return d; } return 0; };
// Đi ngược từ căn xuống: ước đầu tiên gặp được cho hình gần vuông nhất.
const chuVi = S => { let a = Math.floor(Math.sqrt(S)); while (S % a) a--; return 2 * (a + S / a); };
// Nhỏ thì thử mọi bộ ba. Lớn thì đếm bằng công thức: 7x + 4y = (3m - n) / 2 nên x cùng dư với -(3m - n) / 2 khi chia cho 4.
const trau = ({ n, m }) => {
  if (n <= 200) { let r = 0; for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) for (let z = 0; z <= n; z += 3) if (x + y + z === n && 5 * x + 3 * y + z / 3 === m) r++; return r; }
  const d = 3 * m - n; if (d < 0 || d % 2) return 0;
  const lo = Math.max(0, Math.ceil((d - 8 * n) / 6)), hi = Math.min(n, Math.floor(d / 14)); let c = -1;
  for (let k = 0; k < 4; k++) if ((d / 2 - 7 * k) % 4 === 0) c = k;
  return c < 0 ? 0 : Math.max(0, Math.floor((hi - c) / 4) - Math.ceil((lo - c) / 4) + 1);
};
// Nhỏ thì so mọi cặp. Lớn thì đánh dấu từng chiều cao rồi quét một lượt.
const ganNhat = a => {
  let r = Infinity;
  if (a.length <= 1000) { for (let i = 0; i < a.length; i++) for (let j = 0; j < i; j++) r = Math.min(r, Math.abs(a[i] - a[j])); return r; }
  const co = new Uint8Array(2000001); for (const x of a) { if (co[x]) return 0; co[x] = 1; }
  for (let x = 0, truoc = -Infinity; x < co.length; x++) if (co[x]) { r = Math.min(r, x - truoc); truoc = x; } return r;
};
const slowLesson = {
  'chieu-cao': t => ganNhat(t.a),
  // Hạng của mỗi bạn là số bạn phải đứng trước bạn đó.
  'bang-xep-hang': t => { const r = []; for (const [a, x] of t.v) r[t.v.filter(([b, y]) => y > x || (y === x && b < a)).length] = a; return r.join('\n'); },
  // Với mỗi bạn thấp nhất đội, tìm bạn cao nhất bằng mảng đếm. k quá lớn so với n nhỏ thì thử thẳng mọi cặp hai đầu.
  'chon-doi': t => { if (t.a.length <= 1000) { let r = Infinity; for (const lo of t.a) for (const hi of t.a) if (hi >= lo && hi - lo < r && t.a.filter(x => x >= lo && x <= hi).length >= t.k) r = hi - lo; return r; }
    const d = new Int32Array(2000002); for (const x of t.a) d[x]++; let r = Infinity; for (let lo = 1, hi = 0, c = 0; lo <= 2000000; c -= d[lo++]) { while (c < t.k && hi < 2000000) c += d[++hi]; if (c < t.k) break; r = Math.min(r, hi - lo); } return r; },
  // Nhỏ thì thử mọi nhà. Lớn thì ghép nhà xa nhất bên trái với nhà xa nhất bên phải.
  'diem-hen': t => { if (t.a.length <= 1000) return Math.min(...t.a.map(p => t.a.reduce((s, x) => s + Math.abs(x - p), 0))); const b = Float64Array.from(t.a).sort(); let r = 0n; for (let i = 0, j = b.length - 1; i < j;) r += BigInt(b[j--] - b[i++]); return r; },
  // Nhỏ thì đánh dấu từng thời điểm. Lớn thì đếm số người trong phòng khi có bạn vào hoặc ra.
  'phong-hoc': t => { if (t.v.every(x => x[1] <= 10000)) { const s = new Set(); for (const [a, b] of t.v) for (let x = a; x < b; x++) s.add(x); return s.size; } const e = t.v.flatMap(([a, b]) => [[a, 1], [b, -1]]).sort((x, y) => x[0] - y[0]); let r = 0, c = 0, truoc = 0; for (const [x, d] of e) { if (c > 0) r += x - truoc; c += d; truoc = x; } return r; },
  'tram-trau': t => trau(t),
  'tam-giac': t => { let r = 0; const a = t.a, n = a.length; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) for (let k = 0; k < j; k++) if (2 * Math.max(a[i], a[j], a[k]) < a[i] + a[j] + a[k]) r++; return r; },
  'chia-keo': t => brute['chia-hai-phan']({ v: t.a }),
  // Quy hoạch động theo tập nhà đã thăm.
  'tham-ban': t => { const v = t.v, n = v.length, d = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]), f = Array.from({ length: 1 << n }, () => Array(n).fill(Infinity)); for (let i = 0; i < n; i++) f[1 << i][i] = d([0, 0], v[i]); for (let m = 1; m < 1 << n; m++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!(m >> j & 1)) f[m | 1 << j][j] = Math.min(f[m | 1 << j][j], f[m][i] + d(v[i], v[j])); return Math.min(...f[(1 << n) - 1]); },
  // Nhảy theo đèn thứ hai thay vì đèn thứ nhất.
  'hai-den': t => { for (let k = 0; k <= t.a; k++) { const s = t.y + k * t.b; if (s >= t.x && (s - t.x) % t.a === 0) return s; } return -1; },
  'hang-rao': t => chuVi(t.S),
  'nhieu-uoc': t => { const d = new Uint16Array(t.n + 1); let b = 1; for (let i = 1; i <= t.n; i++) for (let j = i; j <= t.n; j += i) d[j]++; for (let i = 1; i <= t.n; i++) if (d[i] > d[b]) b = i; return b; },
  // Sàng mọi số nguyên tố tới căn của 10⁹ rồi chia thử.
  'nhieu-nguyen-to': t => { const s = new Uint8Array(31624), p = []; for (let i = 2; i < s.length; i++) if (!s[i]) { p.push(i); for (let j = 2 * i; j < s.length; j += i) s[j] = 1; } return t.a.filter(x => x > 1 && p.every(q => q >= x || x % q)).length; },
  'xep-hang': t => { const q = Array.from({ length: t.n }, (_, i) => i + 1); let d = 0; while (q.length - d > 1) { q.push(q[d + 1]); d += 2; } return q[d]; },
  'ghe-da-ngoi': t => { const s = new Set(); for (let x = 0; !s.has(x); x = (t.a * x + t.c) % t.m) s.add(x); return s.size; },
  'nam-nhuan': t => { const d = new Date(0); d.setUTCFullYear(t.y, 1, 29); return d.getUTCMonth() === 1 ? 'YES' : 'NO'; },
  'tong-chu-so': t => { let r = 0n; for (let x = BigInt(t.x); x; x /= 10n) r += x % 10n; return r; },
  'day-doi-xung': t => (t.a.join() === [...t.a].reverse().join() ? 'YES' : 'NO'),
  'cap-tong-s': t => { const c = new Map(); let r = 0; for (const x of t.a) { r += c.get(t.s - x) || 0; c.set(x, (c.get(x) || 0) + 1); } return r; },
  'chenh-lech': t => t.v.map(a => { let r = 0; for (const x of a) for (const y of a) if (x - y > r) r = x - y; return r; }).join('\n'),
  'doc-den-het': t => { let n = 0, s = 0; for (const m of t.doc.matchAll(/-?\d+/g)) { n++; s += Number(m[0]); } return `${n} ${s}`; },
  'diem-trung-binh': t => (t.a.reduce((a, b) => a + b) / t.a.length).toFixed(2),
  // Với mỗi lệnh HOI, cộng lại từ đầu.
  'so-quy': t => t.q.flatMap((l, i) => (l !== 'HOI' ? [] : [t.q.slice(0, i).reduce((s, x) => s + Number(x.replace('THU ', '').replace('CHI ', '-').replace('HOI', '0')), 0)])).join('\n'),
  'thu-thach-0-1': t => { let r = 0; for (let i = t.a.length - 1; i > 0; i--) if (t.a[i] - t.a[i - 1] > 0) r++; return r; },
  'thu-thach-0-2': t => { for (let x = 1001; x >= -1001; x -= 2) if (t.a.includes(x)) return x; return 'KHONG'; },
  'thu-thach-0-3': t => { const m = Math.max(...t.v.map(s => s.length)); return t.v.find(s => s.length === m); },
  'thu-thach-0-4': t => t.v.map(s => Math.max(...s.split(/[HB]/).map(x => x.length))).join('\n'),
  // Chia tay từng chữ số, tới chữ số thứ ba rồi mới làm tròn.
  'thu-thach-0-5': t => { let s = 0n, m = 0n; for (const [a, b] of t.v) { s += BigInt(a); m += BigInt(b) * BigInt(a); } const chu = [m / s]; let r = m % s; for (let i = 0; i < 2; i++) { r *= 10n; chu.push(r / s); r %= s; } let x = chu[0] * 100n + chu[1] * 10n + chu[2]; if (r * 2n > s) x++; return `${x / 100n}.${String(x % 100n).padStart(2, '0')}`; },
  'thu-thach-1-1': t => { let r = 1; for (let i = t.a.length - 1; i > 0; i--) if (t.a[i] !== t.a[i - 1]) r++; return r; },
  'thu-thach-1-2': t => { const a = [...t.a].sort((x, y) => x - y); return a.filter((x, i) => x !== a[i - 1] && x !== a[i + 1]).length; },
  'thu-thach-1-3': t => { let r = 0; for (let x = 0; x <= t.s; x += t.a) for (let y = x; y <= t.s; y += t.b) if ((t.s - y) % t.c === 0) r++; return r; },
  'thu-thach-1-4': t => { let r = 0; for (let x of t.v) while (x) { x >>= 1n; r++; } return r; },
  // Chỉ thử 2, 3 và các số dạng 6k ± 1.
  'thu-thach-1-5': t => { const n = t.n; if (n < 4) return n > 1 ? 'CO' : 'KHONG'; if (n % 2 === 0 || n % 3 === 0) return 'KHONG'; for (let i = 5; i <= Math.sqrt(n); i += 6) if (n % i === 0 || n % (i + 2) === 0) return 'KHONG'; return 'CO'; },
  'dot-nong': t => dotNong(t.a),
  'thu-khoa': t => { const s = t.v.map(x => x.d.reduce((a, b) => a + b)); return t.v[s.indexOf(Math.max(...s))].ten; },
  'doi-mili-giay': t => { let r = 0; for (let i = 0; i < t.d; i++) r += 86400000; return r; },
  'dem-cap': t => t.a.length <= 5000 ? t.a.reduce((r, x, i) => r + t.a.slice(0, i).filter(y => y === x).length, 0) : Object.values(Object.groupBy(t.a, x => x)).reduce((r, g) => r + BigInt(g.length) * BigInt(g.length - 1) / 2n, 0n),
  'so-sanh-phan-so': t => soSanh(...t.v.map(BigInt)),
  'tich-chia-du': t => { const [a, b, c, m] = t.v.map(BigInt); return mulmod(mulmod(a, b, m), c, m); },
  'tong-tien': t => t.v.reduce((s, [a, b]) => s + BigInt(a) * BigInt(b), 0n), 'doan-con-tong-k': t => t.a.length <= 5000 ? slow(t.a, t.K) : null };
const loaded = [];
for (const e of lessons) { const { lesson } = await e.load(); check(lesson.id === e.id && lesson.title === e.title, e.id + ': id, title phải khớp với index.js'); const ds = lesson.programs ? lesson.programs.map((p, k) => ({ ...p, id: partId(e.id, k) })) : [lesson];
  check((e.count || 1) === ds.length, e.id + ': count trong index.js không khớp');
  for (const l of ds) { check(slowLesson[l.id], l.id + ': thiếu vét cạn trong slowLesson'); loaded.push(l); } }
// Thử thách: mỗi dòng chọn được phải là lỗi hoặc có lời giải thích, và không vừa là cả hai.
for (const { id, bugs, innocent, problem, guess } of loaded.filter(l => l.bugs)) {
  const ds = [...new Set(problem.starter.split('\n').filter(pickable).map(x => x.trim()))], loi = bugs.flatMap(b => b.at);
  for (const x of ds) check(loi.includes(x) !== x in innocent, `${id}: dòng "${x}" cần đúng một lời giải thích`);
  for (const x of [...loi, ...Object.keys(innocent)]) check(ds.includes(x), `${id}: không có dòng "${x}" trong code`);
  if (!guess) check(changedLines(problem.starter, problem.solution) === bugs.length, id + ': cách sửa mẫu phải đổi đúng một dòng cho mỗi lỗi');
}
// Chương trình đoán quá giờ: code ban đầu phải cho kết quả đúng, chương trình kịp giờ thì đúng cả test lớn.
for (const { id, bugs, problem: p, guess } of loaded.filter(l => l.guess)) {
  check(guess.steps.filter(x => x[1]).length === 1, id + ': cần đúng một mức số bước đúng'); const ts = p.makeTests(), exe = build('goc-' + id, p.starter);
  check(ts[p.heavy]?.sub === p.subtasks.length - 1, id + ': heavy phải là test của subtask lớn nhất'); check(exe(p.sample.stdin) === p.sample.want, id + ': code ban đầu sai ví dụ');
  for (const [i, t] of ts.entries()) if (!bugs || t.sub === 0) check(exe(t.stdin) === t.want, `${id}: code ban đầu, test ${i + 1}`);
}
for (const l of [...levels, ...loaded.filter(x => x.review).map(x => x.review.level)]) {
  const exe = build(l.id, wrap(l.cpp)); let broke = 0, min = Infinity;
  for (let i = 0; i < 1500; i++) { const p = gen[l.id](); const w = l.wrong(p), r = l.right(p);
    if (i < 400) check(exe(l.stdin(p)) === String(w), l.id + ' cpp != js ' + JSON.stringify(p));
    check(r === brute[l.id](p), l.id + ' đáp án ' + JSON.stringify(p)); if (w !== r) { broke++; min = Math.min(min, l.size(p)); } }
  const d = l.parse(Object.fromEntries(l.fields.map(f => [f.key, f.value]))); check(!d.error && l.wrong(d) === l.right(d), l.id + ': input mặc định phải để code chạy đúng');
  check(min === l.par, `${l.id}: par ${l.par}, tìm được ${min}`); console.log(l.id, 'bẻ được', broke, '/1500, nhỏ nhất', min);
}
for (let i = 0; i < 2000; i++) { const a = arr(R(1, 12), -3, 3), K = R(-4, 4); check(solve(a, K) === slow(a, K), 'solve'); }
for (const { id, problem: { subtasks, makeTests } } of loaded) for (const [i, t] of makeTests().entries()) check(subtasks[t.sub].ok?.(t) ?? true, `${id}: test ${i + 1} không đúng ràng buộc của subtask`);
for (const { id, problem: { recheck, makeTests } } of loaded) check(recheck === undefined || makeTests()[recheck], id + ': recheck trỏ tới test không có');
for (const c of cards) check(lessons.some(l => l.id === c.lesson && l.kind !== 'practice'), 'thẻ ghi nhớ gắn với bài không có: ' + c.lesson);
for (const { id, problem: { solution, makeTests, sample } } of loaded) {
  const best = build('loi-giai-' + id, solution); let n = 0;
  check(best(sample.stdin) === sample.want, id + ': ví dụ trong đề');
  for (const [i, t] of makeTests().entries()) { n++; check(best(t.stdin) === t.want, `${id}: lời giải mẫu, test ${i + 1}`); const b = slowLesson[id]?.(t); if (b != null) check(String(b) === t.want, `${id}: đáp án test ${i + 1}`); }
  console.log(id, 'lời giải mẫu đã qua', n, 'test');
}
// So kết quả: bỏ qua dấu cách cuối dòng, nhưng không bỏ qua chỗ xuống dòng.
for (const [a, b, ok] of [['1 2 \n3\n\n', '1 2\n3', true], ['5\r\n', '5', true], ['1\n2', '1 2', false], ['1  2', '1 2', false], ['', '0', false]]) check(same(a, b) === ok, 'same ' + JSON.stringify([a, b]));
check(firstDiff('1 2', '1\n2').layout, 'firstDiff: sai xuống dòng'); check(firstDiff('12', '1\n2').layout, 'firstDiff: in dính'); check(!firstDiff('1 23', '12 3').layout, 'firstDiff: khác giá trị'); check(firstDiff('1\n5\n', '1\n2').line === 2, 'firstDiff: dòng lệch'); check(firstDiff('1', '1\n2').got === undefined, 'firstDiff: thiếu dòng'); check(firstDiff('1\n2', '1').want === undefined, 'firstDiff: thừa dòng');
// Phần xem từng lệnh đọc: read() phải giống C++ thật, và đáp án phải nằm trong các lựa chọn.
const docThat = build('doc', wrap(`string s; char k; stringstream in; { string all((istreambuf_iterator<char>(cin)), {}); auto p = all.find('|'); stringstream ks(all.substr(0, p)); in.str(all.substr(p + 1)); while (ks >> k) { s = ""; if (k == 'c') in >> s; else if (k == 'g') getline(in, s); else { int c = in.get(); if (c >= 0) s = string(1, (char)c); } for (char &c : s) if (c == '\\n') c = '~'; cout << "[" << s << "]"; } }`));
for (let i = 0; i < 300; i++) {
  const s = Array.from({ length: R(4, 14) }, () => 'ab  \n'[R(0, 4)]).join('') + 'x x x x\nx\nx\nx\n', ks = Array.from({ length: 4 }, () => 'cgi'[R(0, 2)]); let pos = 0, ra = '';
  for (const k of ks) { const r = read(s, pos, { kind: { c: 'cin', g: 'getline', i: 'ignore' }[k] }); pos = r.pos; ra += `[${r.value.replace('\n', '~')}]`; }
  check(docThat(ks.join('') + '|' + s) === ra, 'read ' + JSON.stringify([ks, s, ra]));
}
for (const l of loaded) for (const w of [l.limits, l.approach]) if (w?.widget === reader) { let pos = 0; for (const s of w.params.steps) { const r = read(w.params.input, pos, s); pos = r.pos; check(s.choices.includes(r.value), `${l.id}: thiếu lựa chọn đúng ${JSON.stringify(r.value)}`); check(new Set(s.choices).size === s.choices.length, l.id + ': lựa chọn trùng'); } }
// Đoán mức tăng: count() phải giống C++ thật, và luôn có đúng một lựa chọn đúng.
for (const l of loaded) for (const w of [l.limits, l.approach]) if (w?.widget === growth) for (const [i, x] of w.params.items.entries()) {
  const exe = build(`tang-${l.id}-${i}`, wrap(`long long n, buoc = 0; cin >> n;\n${x.code}\ncout << buoc;`));
  for (const n of [x.n, 2 * x.n, 4 * x.n]) check(exe(n + '\n') === String(x.count(n)), `${l.id}: đoạn ${i + 1}, count(${n}) khác C++`);
  for (const n of [x.n, 2 * x.n]) check(GROW.filter(g => g[1](x.count(n), x.count(2 * n))).length === 1, `${l.id}: đoạn ${i + 1} cần đúng một lựa chọn đúng`);
}
// Đếm trường hợp: so với liệt kê thật khi n nhỏ.
const dem = [n => { let r = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) r++; return r; }, n => { let r = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) for (let k = 0; k < j; k++) r++; return r; }, n => 2 ** n, n => { const f = k => (k ? k * f(k - 1) : 1); return f(n); }];
for (const n of [5, 10, 13]) KINDS.forEach(([ten, log], i) => check(Math.round(10 ** log(n)) === dem[i](n), `${ten}, n = ${n}`));
check([10, 20, 500, 5000].map(n => KINDS.map(k => +inTime(k[1](n))).join('')).join() === '1111,1110,1100,1000', 'bảng kịp giờ của kiểu vét cạn');
console.log(bad ? bad + ' lỗi' : 'Tất cả đều đúng'); process.exit(bad ? 1 : 0);
