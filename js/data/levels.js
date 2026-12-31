// Mỗi màn: cpp là code sai hiển thị cho học sinh, wrong() là bản JS chạy y hệt, right() là đáp án đúng.
// stage: chặng trong js/data/stages.js.
// tests/kiem-tra.mjs biên dịch cpp và so với wrong() trên hàng nghìn input ngẫu nhiên.
import { nums, list } from './input.js';

function coinBest(c, S) {
  const d = [0], from = [0];
  for (let i = 1; i <= S; i++) { d[i] = Infinity; for (const x of c) if (x <= i && d[i - x] + 1 < d[i]) { d[i] = d[i - x] + 1; from[i] = x; } }
  const use = []; for (let s = S; s; s -= from[s]) use.push(from[s]);
  return use.sort((a, b) => b - a);
}
function coinGreedy(c, S) { const use = []; for (const x of [...c].sort((a, b) => b - a)) while (S >= x) { S -= x; use.push(x); } return use; }

function pickShort(v) {
  const o = v.map((x, i) => i).sort((a, b) => (v[a][1] - v[a][0]) - (v[b][1] - v[b][0]) || a - b), got = [];
  for (const i of o) if (got.every(j => v[i][0] >= v[j][1] || v[i][1] <= v[j][0])) got.push(i);
  return got;
}
function pickEnd(v) {
  const o = v.map((x, i) => i).sort((a, b) => v[a][1] - v[b][1] || a - b), got = []; let end = -1;
  for (const i of o) if (v[i][0] >= end) { got.push(i); end = v[i][1]; }
  return got;
}

export const levels = [
  {
    id: 'so-lon-nhat', stage: 0, title: 'Số lớn nhất', tag: 'Khởi động',
    task: 'Cho một dãy số nguyên. In ra số lớn nhất trong dãy.',
    rules: '1 đến 10 số, mỗi số từ −100 đến 100',
    fields: [{ key: 'a', label: 'Dãy số của bạn', value: '3 8 5' }],
    parse: f => { const a = list(f.a, { max: 10, lo: -100, hi: 100 }); return typeof a === 'string' ? { error: a } : { a }; },
    wrong: ({ a }) => { let m = 0; for (const x of a) if (x > m) m = x; return m; },
    right: ({ a }) => Math.max(...a),
    stdin: ({ a }) => `${a.length}\n${a.join(' ')}\n`,
    size: ({ a }) => a.length, unit: 'số', par: 1,
    cpp: `int n;
cin >> n;
int best = 0;
for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    if (x > best) best = x;
}
cout << best;`,
    hints: ['Trước khi đọc số nào, best đang bằng mấy?', 'Số 0 đó có chắc nằm trong dãy không?', 'Thử một dãy mà mọi số đều nhỏ hơn 0.'],
    why: 'best bắt đầu từ 0, một số có thể không hề có trong dãy. Khi mọi số đều âm, không số nào vượt qua được 0.',
    fix: 'Khởi tạo best bằng phần tử đầu tiên của dãy.',
    sign: 'Thấy biến "lớn nhất" khởi tạo bằng 0, thử ngay một dãy toàn số âm.'
  },
  {
    id: 'doi-tien', stage: 4, title: 'Đổi tiền', tag: 'Tham lam',
    task: 'Có các loại xu, mỗi loại dùng bao nhiêu cũng được. Trả đúng số tiền S bằng ít xu nhất. In ra số xu.',
    rules: 'Tối đa 6 loại xu từ 1 đến 50, luôn có xu 1. S từ 1 đến 200',
    fields: [{ key: 'c', label: 'Các loại xu', value: '1 5 10' }, { key: 's', label: 'Số tiền S', value: '18', small: true }],
    parse: f => {
      const c = list(f.c, { max: 6, lo: 1, hi: 50 }); if (typeof c === 'string') return { error: c };
      if (!c.includes(1)) return { error: 'Cần có xu 1 để số tiền nào cũng trả được.' };
      if (new Set(c).size < c.length) return { error: 'Mỗi loại xu chỉ ghi một lần.' };
      const s = list(f.s, { max: 1, lo: 1, hi: 200 }); return typeof s === 'string' ? { error: 'S phải là một số từ 1 đến 200.' } : { c, S: s[0] };
    },
    wrong: ({ c, S }) => coinGreedy(c, S).length,
    right: ({ c, S }) => coinBest(c, S).length,
    stdin: ({ c, S }) => `${c.length} ${S}\n${c.join(' ')}\n`,
    size: ({ c }) => c.length, unit: 'loại xu', par: 3,
    detail: ({ c, S }) => [`Code trả: ${coinGreedy(c, S).join(' + ')}`, `Cách tốt nhất: ${coinBest(c, S).join(' + ')}`],
    cpp: `int k, S;
cin >> k >> S;
vector<int> xu(k);
for (int &x : xu) cin >> x;
sort(xu.rbegin(), xu.rend());
int dem = 0;
for (int x : xu) {
    dem += S / x;
    S %= x;
}
cout << dem;`,
    hints: ['Code luôn lấy xu to nhất còn vừa. Khi nào lấy xu to lại khiến phần còn lại khó trả?', 'Tìm số tiền trả gọn bằng hai xu cỡ vừa.', 'Dùng xu 1, 3, 4. Thử vài số tiền nhỏ hơn 10.'],
    why: 'Lấy xu to nhất là lựa chọn tốt nhất lúc này, nhưng phần tiền còn lại có thể phải trả bằng rất nhiều xu nhỏ.',
    fix: 'Với bộ xu bất kỳ, dùng quy hoạch động: d[s] = min(d[s − x] + 1) trên mọi loại xu x.',
    sign: 'Định "cứ lấy cái to nhất"? Tìm phản ví dụ nhỏ trước khi viết code.'
  },
  {
    id: 'chon-hoat-dong', stage: 4, title: 'Ngày hội câu lạc bộ', tag: 'Tham lam',
    task: 'Mỗi hoạt động có giờ bắt đầu và kết thúc. Chọn được nhiều hoạt động nhất sao cho không cái nào chồng giờ nhau. Kết thúc lúc 5 và bắt đầu lúc 5 thì không tính là chồng.',
    rules: 'Tối đa 8 hoạt động, giờ từ 0 đến 24, mỗi dòng một hoạt động',
    fields: [{ key: 'v', label: 'Mỗi dòng: giờ bắt đầu, giờ kết thúc', value: '7 9\n8 12\n13 15', lines: true }],
    parse: f => {
      const rows = f.v.split('\n').filter(x => x.trim());
      if (!rows.length || rows.length > 8) return { error: 'Cần từ 1 đến 8 dòng.' };
      const v = [];
      for (const [i, r] of rows.entries()) {
        const a = nums(r);
        if (!a || a.length !== 2) return { error: `Dòng ${i + 1} cần đúng hai số nguyên.` };
        if (a[0] < 0 || a[1] > 24 || a[0] >= a[1]) return { error: `Dòng ${i + 1}: giờ bắt đầu phải nhỏ hơn giờ kết thúc, trong khoảng 0 đến 24.` };
        v.push(a);
      }
      return { v };
    },
    wrong: ({ v }) => pickShort(v).length,
    right: ({ v }) => pickEnd(v).length,
    stdin: ({ v }) => `${v.length}\n${v.map(x => x.join(' ')).join('\n')}\n`,
    size: ({ v }) => v.length, unit: 'hoạt động', par: 3,
    timeline: ({ v }) => ({ v, wrong: pickShort(v), right: pickEnd(v) }),
    cpp: `int n;
cin >> n;
vector<pair<int,int>> v(n);
for (auto &x : v) cin >> x.first >> x.second;
// hoạt động ngắn nhất xếp trước
stable_sort(v.begin(), v.end(), [](auto a, auto b) {
    return a.second - a.first < b.second - b.first;
});
vector<pair<int,int>> chon;
for (auto x : v) {
    bool ok = true;
    for (auto y : chon)
        if (x.first < y.second && y.first < x.second)
            ok = false;
    if (ok) chon.push_back(x);
}
cout << chon.size();`,
    hints: ['Một hoạt động ngắn có thể chắn mất bao nhiêu hoạt động khác?', 'Đặt một hoạt động ngắn vào đúng chỗ giao của hai hoạt động dài.', 'Hai hoạt động dài nối tiếp nhau, ví dụ 1 đến 6 và 6 đến 11. Thêm một cái ngắn đè lên cả hai.'],
    why: 'Hoạt động ngắn nằm ngay chỗ nối của hai hoạt động dài. Chọn nó là mất cả hai.',
    fix: 'Sắp theo giờ kết thúc sớm nhất. Chọn cái kết thúc sớm luôn chừa lại nhiều thời gian nhất cho phần sau.',
    sign: 'Bài chọn khoảng thời gian: thử sắp theo giờ kết thúc, đừng sắp theo độ dài.'
  }
];
export const levelUrl = id => `index.html?man=${encodeURIComponent(id)}#play`;
