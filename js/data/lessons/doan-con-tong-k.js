// Bài mẫu: đếm đoạn con có tổng bằng K.
import { fmt } from '../../dom.js';
import { list } from '../input.js';
import { pickSegments } from '../../widgets/pick-segments.js';
import { race } from '../../widgets/race.js';
import { prefixScope } from '../../widgets/prefix-scope.js';

const N_MAX = 200000;
/** empty = false: quên ghi tiền tố rỗng, dùng cho màn Bẻ Code ở cửa 5. */
export function solve(a, K, empty = true) {
  const m = new Map(empty ? [[0, 1]] : []); let s = 0, r = 0;
  for (const x of a) { s += x; r += m.get(s - K) || 0; m.set(s, (m.get(s) || 0) + 1); }
  return r;
}
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rand = (seed, n, lo, hi) => { const r = rng(seed); return Array.from({ length: n }, () => lo + Math.floor(r() * (hi - lo + 1))); };
const T = (sub, a, K) => ({ sub, a, K });

const subtasks = [
  { points: 30, text: 'n ≤ 500' },
  { points: 30, text: 'n ≤ 5.000' },
  { points: 20, text: 'n ≤ 200.000, mọi số đều dương và K ≥ 1' },
  { points: 20, text: 'n ≤ 200.000, không ràng buộc thêm' }
];
/** Test sinh ra khi cần, luôn giống nhau ở mọi máy. */
const makeTests = () => [
  T(0, [1, -1, 1], 1), T(0, [7], 7), T(0, rand(1, 500, -3, 3), 2), T(0, Array(500).fill(0), 0),
  T(1, rand(2, 5000, -10, 10), 0), T(1, Array(5000).fill(0), 0), T(1, rand(3, 5000, -1e9, 1e9), 5),
  T(2, rand(4, N_MAX, 1, 10), 500), T(2, Array(N_MAX).fill(1), 1000),
  T(3, rand(5, N_MAX, -5, 5), 7), T(3, Array(N_MAX).fill(0), 0), T(3, Array.from({ length: N_MAX }, (_, i) => (i < N_MAX / 2 ? 1e9 : -1e9)), 1e14)
].map(t => ({ ...t, stdin: `${t.a.length} ${t.K}\n${t.a.join(' ')}\n`, want: String(solve(t.a, t.K)) }));

const sample = { stdin: '3 1\n1 -1 1\n', want: '3' };
const starter = `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    long long K;
    cin >> n >> K;
    vector<int> a(n);
    for (int &x : a) cin >> x;

    long long ans = 0;
    // Viết phần của bạn ở đây


    cout << ans << "\\n";
}
`;
const solution = starter.replace(/    \/\/ Viết[\s\S]*?\n\n\n/, `    map<long long, int> cnt;
    cnt[0] = 1;              // tiền tố rỗng
    long long sum = 0;
    for (int x : a) {
        sum += x;
        auto it = cnt.find(sum - K);
        if (it != cnt.end()) ans += it->second;
        cnt[sum]++;
    }

`);
const scopeCode = `map<long long, int> cnt;
cnt[0] = 1;
long long sum = 0, ans = 0;
for (int x : a) {
    sum += x;
    auto it = cnt.find(sum - K);
    if (it != cnt.end()) ans += it->second;
    cnt[sum]++;
}`;

const miniLevel = {
  id: 'thieu-so-0', title: 'Quên một dòng', tag: 'Bài mẫu',
  task: 'Một bạn cùng lớp giải đúng ý tưởng nhưng quên dòng cnt[0] = 1. Tìm một dãy và số K làm code của bạn ấy sai.',
  rules: '1 đến 8 số, mỗi số và K từ −20 đến 20',
  fields: [{ key: 'a', label: 'Dãy số', value: '2 3 -1' }, { key: 'k', label: 'Số K', value: '9', small: true }],
  parse: f => {
    const a = list(f.a, { max: 8, lo: -20, hi: 20 }); if (typeof a === 'string') return { error: a };
    const k = list(f.k, { max: 1, lo: -20, hi: 20 }); return typeof k === 'string' ? { error: 'K phải là một số từ −20 đến 20.' } : { a, K: k[0] };
  },
  wrong: ({ a, K }) => solve(a, K, false), right: ({ a, K }) => solve(a, K),
  stdin: ({ a, K }) => `${a.length} ${K}\n${a.join(' ')}\n`,
  size: ({ a }) => a.length, unit: 'số', par: 1,
  cpp: `long long n, K;
cin >> n >> K;
map<long long, int> cnt;
long long sum = 0, ans = 0;
for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    sum += x;
    auto it = cnt.find(sum - K);
    if (it != cnt.end()) ans += it->second;
    cnt[sum]++;
}
cout << ans;`,
  hints: ['cnt[0] = 1 đại diện cho "chưa lấy số nào". Đoạn nào cần đến nó?', 'Thử một đoạn bắt đầu ngay từ số đầu tiên.', 'Dãy chỉ có một số, và K bằng chính số đó.'],
  why: 'Đoạn bắt đầu từ số đầu tiên có tổng đúng bằng sum. Nó cần ghép với tiền tố rỗng có tổng 0, mà tiền tố đó chưa được ghi vào cnt.',
  fix: 'Đặt cnt[0] = 1 trước vòng lặp.',
  sign: 'Đếm bằng tổng tiền tố: luôn ghi tiền tố rỗng trước, cnt[0] = 1.'
};

export const lesson = {
  id: 'doan-con-tong-k', title: 'Đoạn con có tổng K',
  statement: `    <p>Cho dãy gồm n số nguyên và một số K. Hãy đếm số đoạn con liên tiếp có tổng đúng bằng K. Hai đoạn ở hai vị trí khác nhau được tính là khác nhau.</p>
    <div class="io"><div><h2>Input</h2><p>Dòng 1: n và K.<br>Dòng 2: n số nguyên của dãy.</p><pre>3 1
1 -1 1</pre></div>
    <div><h2>Output</h2><p>Một số duy nhất: số đoạn con có tổng bằng K.</p><pre>3</pre></div></div>
    <p>Giới hạn: 1 ≤ n ≤ 200.000. Mỗi số có giá trị tuyệt đối không quá 10<sup>9</sup>, |K| ≤ 10<sup>14</sup>. Thời gian: 3 giây.</p>`,
  problem: {
    makeTests, subtasks, sample, starter, solution,
    size: t => t.a.length,
    describe: t => t.a.length <= 10 ? `Dãy ${t.a.join(', ')} với K = ${t.K}` : `Dãy ${fmt(t.a.length)} số, K = ${fmt(t.K)}`
  },
  understand: {
    widget: pickSegments, params: { a: [1, -1, 1, 1], K: 1 },
    after: 'Để ý hai điều: đoạn chỉ có một số cũng tính, và đoạn dài hơn vẫn có thể có tổng nhỏ hơn vì dãy có số âm. Điều thứ hai sẽ quan trọng ở cửa 3.'
  },
  limits: {
    intro: 'Ước lượng thô: máy làm khoảng 100 triệu bước đơn giản mỗi giây. Kéo n từ 10 lên 200.000 và xem ai trụ được trong 3 giây.',
    widget: race, params: { maxN: N_MAX, label: 'Độ dài dãy' },
    questions: [{ q: 'n lên tới 200.000. Cách duyệt mọi cặp đầu và cuối, O(n²), có kịp không?', options: [
      ['Kịp, vì chỉ có hai vòng lặp', false, 'Kéo n lên hết cỡ và nhìn làn O(n²): khoảng 20 tỷ bước.'],
      ['Không, cần cỡ O(n log n) trở xuống', true, 'O(n²) cần khoảng 20 tỷ bước, tức vài phút. Nhưng nó vẫn ăn được các subtask có n nhỏ, nên đừng vứt đi khi thi thật.'],
      ['Không cách nào kịp', false, 'Nhìn hai làn dưới cùng: chúng xong rất nhanh.']
    ] }, { q: 'Đáp án lớn nhất có thể là bao nhiêu, và nên lưu bằng kiểu gì?', options: [
      ['Tối đa 200.000, dùng int', false, 'Đó là số phần tử. Số đoạn con nhiều hơn thế rất nhiều.'],
      ['Khoảng 20 tỷ, dùng long long', true, 'Dãy toàn số 0 với K = 0 thì mọi đoạn đều đúng: n(n + 1)/2, khoảng 20 tỷ. int chỉ chứa được khoảng 2,1 tỷ.'],
      ['Khoảng 20 tỷ, int vẫn đủ', false, 'int chỉ chứa được khoảng 2,1 tỷ.']
    ] }]
  },
  approach: {
    question: { q: 'Bạn chọn hướng nào để được trọn điểm?', options: [
      ['Hai con trỏ: tổng lớn quá thì bỏ bớt bên trái', false, 'Thử dãy 1, −1, 1 với K = 1. Hai con trỏ đếm được 2, đáp án là 3. Cách này cần tổng tăng khi thêm số, mà số âm phá vỡ điều đó. Nó chỉ đúng ở subtask toàn số dương.'],
      ['Duyệt mọi đoạn, cộng dồn', false, 'Luôn đúng, nhưng quá chậm khi n = 200.000. Theo cửa 2, cách này được 60 trên 100 điểm.'],
      ['Sắp xếp dãy rồi tìm nhị phân', false, 'Sắp xếp làm mất thứ tự, mà đoạn con phải gồm các số đứng liền nhau trong dãy gốc.'],
      ['Tổng tiền tố, đếm bằng map', true, 'Mỗi số chỉ xử lý một lần, mỗi lần tra map tốn O(log n). Tổng cộng O(n log n).']
    ] },
    why: { title: 'Vì sao trừ là đủ', text: 'Gọi P[i] là tổng của i số đầu. Tổng đoạn từ l + 1 đến r là P[r] − P[l]. Muốn nó bằng K thì cần P[l] = P[r] − K. Vậy khi đi tới r, chỉ cần biết trước đó có bao nhiêu tiền tố mang giá trị P[r] − K. Biến cnt ghi lại đúng con số ấy.' },
    widget: prefixScope, params: { code: scopeCode, lines: [1, 4, 5, 6, 7], a: '1 -1 1 1', K: '1' }
  },
  tips: ['Bắt đầu với map<long long, int> cnt; và cnt[0] = 1;', 'Trong vòng lặp, làm theo thứ tự: cộng vào sum, tra sum − K, rồi mới ghi sum vào cnt.', 'Tra bằng cnt.find(sum - K). Viết cnt[sum - K] cũng ra đúng nhưng tạo thêm phần tử thừa trong map.'],
  review: {
    level: miniLevel,
    question: { q: 'Bài nào dưới đây cũng giải được bằng tổng tiền tố và map?', options: [
      ['Tìm đường đi ngắn nhất giữa hai thành phố', false, 'Đây là bài đồ thị, không có đoạn liên tiếp nào để cộng dồn.'],
      ['Đếm đoạn con có số chữ A bằng số chữ B', true, 'Đổi A thành 1, B thành −1, các chữ khác thành 0. Bài trở thành đếm đoạn có tổng bằng 0.'],
      ['Tìm dãy con tăng dài nhất, không cần liên tiếp', false, 'Dãy con này không liên tiếp nên không tính được bằng hiệu hai tiền tố.']
    ] }
  }
};
