// Bài mẫu: đếm đoạn con có tổng bằng K.
export const N_MAX = 200000;
export function solve(a, K) {
  const m = new Map([[0, 1]]); let s = 0, r = 0;
  for (const x of a) { s += x; r += m.get(s - K) || 0; m.set(s, (m.get(s) || 0) + 1); }
  return r;
}
function rng(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rand = (seed, n, lo, hi) => { const r = rng(seed); return Array.from({ length: n }, () => lo + Math.floor(r() * (hi - lo + 1))); };
const T = (sub, a, K) => ({ sub, a, K });

export const subtasks = [
  { points: 30, text: 'n ≤ 500' },
  { points: 30, text: 'n ≤ 5.000' },
  { points: 20, text: 'n ≤ 200.000, mọi số đều dương và K ≥ 1' },
  { points: 20, text: 'n ≤ 200.000, không ràng buộc thêm' }
];
/** Test sinh ra khi cần, luôn giống nhau ở mọi máy. */
export const makeTests = () => [
  T(0, [1, -1, 1], 1), T(0, [7], 7), T(0, rand(1, 500, -3, 3), 2), T(0, Array(500).fill(0), 0),
  T(1, rand(2, 5000, -10, 10), 0), T(1, Array(5000).fill(0), 0), T(1, rand(3, 5000, -1e9, 1e9), 5),
  T(2, rand(4, N_MAX, 1, 10), 500), T(2, Array(N_MAX).fill(1), 1000),
  T(3, rand(5, N_MAX, -5, 5), 7), T(3, Array(N_MAX).fill(0), 0), T(3, Array.from({ length: N_MAX }, (_, i) => (i < N_MAX / 2 ? 1e9 : -1e9)), 1e14)
].map(t => ({ ...t, stdin: `${t.a.length} ${t.K}\n${t.a.join(' ')}\n`, want: String(solve(t.a, t.K)) }));

export const sample = { stdin: '3 1\n1 -1 1\n', want: '3' };
export const starter = `#include <bits/stdc++.h>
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
export const solution = starter.replace(/    \/\/ Viết[\s\S]*?\n\n\n/, `    map<long long, int> cnt;
    cnt[0] = 1;              // tiền tố rỗng
    long long sum = 0;
    for (int x : a) {
        sum += x;
        auto it = cnt.find(sum - K);
        if (it != cnt.end()) ans += it->second;
        cnt[sum]++;
    }

`);
export const scopeCode = `map<long long, int> cnt;
cnt[0] = 1;
long long sum = 0, ans = 0;
for (int x : a) {
    sum += x;
    auto it = cnt.find(sum - K);
    if (it != cnt.end()) ans += it->second;
    cnt[sum]++;
}`;
