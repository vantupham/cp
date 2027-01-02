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

// Chạy lại code của màn co-so-am trên dãy số đọc được: got là output, lost là các bộ mà code đọc n từ số còn sót: [bộ, n].
function breakEarly({ v }) {
  const s = v.flatMap(a => [a.length, ...a]), got = [], lost = []; let p = 0, start = 0; // start: chỗ bộ t thật sự bắt đầu
  for (let t = 0; t < v.length; t++) {
    const at = p, n = p < s.length ? s[p++] : 0; let am = false;
    if (at !== start) lost.push([t + 1, n]);
    start += v[t].length + 1;
    for (let i = 0; i < n && p < s.length; i++) if (s[p++] < 0) { am = true; break; }
    got.push(am ? 'CO' : 'KHONG');
  }
  return { got: got.join(' '), lost };
}

const TOI_DA = 100; // số bước tối đa ở màn so-nguyen-to
function thuUoc(n) { let b = 0; for (let i = 2; i < n; i++) { if (++b > TOI_DA) return { b, ra: 'QUA GIO' }; if (n % i === 0) return { b, ra: 'KHONG' }; } return { b, ra: 'CO' }; }
function xepChen(v) { const a = [...v]; let b = 0; for (let i = 1; i < a.length; i++) for (let j = i; j > 0 && a[j - 1] > a[j]; j--) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; b++; } return { b, a }; }

// Màn chia-hai-phan: greedy() làm như code, bestSplit() thử mọi cách chia. Trả về hai phần.
function greedy(v) { const p = [[], []], t = [0, 0]; for (const x of [...v].sort((a, b) => b - a)) { const k = t[0] <= t[1] ? 0 : 1; p[k].push(x); t[k] += x; } return p; }
const sum = a => a.reduce((s, x) => s + x, 0), lech = ([a, b]) => Math.abs(sum(a) - sum(b));
function bestSplit(v) { let best = [v, []]; for (let m = 0; m < 1 << v.length; m++) { const p = [v.filter((_, i) => m >> i & 1), v.filter((_, i) => !(m >> i & 1))]; if (lech(p) < lech(best)) best = p; } return best; }
const viet = ([a, b]) => `${a.join(' + ') || 0} và ${b.join(' + ') || 0}`;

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
    id: 'dem-so-le', stage: 0, title: 'Đếm số lẻ', tag: 'C++ tối thiểu',
    task: 'Cho một dãy số nguyên. Đếm xem có bao nhiêu số lẻ.',
    rules: '1 đến 10 số, mỗi số từ −100 đến 100',
    fields: [{ key: 'a', label: 'Dãy số của bạn', value: '3 8 5' }],
    parse: f => { const a = list(f.a, { max: 10, lo: -100, hi: 100 }); return typeof a === 'string' ? { error: a } : { a }; },
    wrong: ({ a }) => a.filter(x => x % 2 === 1).length,
    right: ({ a }) => a.filter(x => x % 2 !== 0).length,
    stdin: ({ a }) => `${a.length}\n${a.join(' ')}\n`,
    size: ({ a }) => a.length, unit: 'số', par: 1,
    cpp: `int n;
cin >> n;
int dem = 0;
for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    if (x % 2 == 1) dem++;
}
cout << dem;`,
    hints: ['Trong Python, điều kiện này đúng với mọi số lẻ. C++ thì chưa chắc.', 'Phép % của C++ cho kết quả cùng dấu với số bị chia.', 'Thử một số lẻ nhỏ hơn 0.'],
    why: 'Trong C++, −7 % 2 bằng −1, không phải 1 như Python. Số lẻ âm không thỏa điều kiện x % 2 == 1 nên bị bỏ qua.',
    fix: 'Viết x % 2 != 0. Điều kiện này đúng với cả số âm.',
    sign: 'Dùng % với số có thể âm: C++ cho kết quả âm, khác Python.'
  },
  {
    id: 'so-lon-nhi', stage: 0, title: 'Số lớn nhì', tag: 'C++ tối thiểu',
    task: 'Xếp dãy số từ lớn đến bé rồi in ra số đứng thứ hai. Nếu có hai số cùng lớn nhất thì đáp án chính là số đó.',
    rules: '2 đến 10 số, mỗi số từ −100 đến 100',
    fields: [{ key: 'a', label: 'Dãy số của bạn', value: '3 5 8' }],
    parse: f => { const a = list(f.a, { min: 2, max: 10, lo: -100, hi: 100 }); return typeof a === 'string' ? { error: a } : { a }; },
    wrong: ({ a }) => { let nhat = -1000, nhi = -1000; for (const x of a) if (x > nhat) { nhi = nhat; nhat = x; } return nhi; },
    right: ({ a }) => [...a].sort((x, y) => y - x)[1],
    stdin: ({ a }) => `${a.length}\n${a.join(' ')}\n`,
    size: ({ a }) => a.length, unit: 'số', par: 2,
    cpp: `int n;
cin >> n;
int nhat = -1000, nhi = -1000;
for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    if (x > nhat) {
        nhi = nhat;
        nhat = x;
    }
}
cout << nhi;`,
    hints: ['nhi chỉ thay đổi khi nào?', 'Một số nhỏ hơn nhat nhưng lớn hơn nhi thì code làm gì với nó?', 'Đặt số lớn nhất ở ngay đầu dãy.'],
    why: 'Code chỉ xét các số lớn hơn nhat. Số đứng sau số lớn nhất không bao giờ được so với nhi.',
    fix: 'Thêm nhánh: else if (x > nhi) nhi = x.',
    sign: 'Giữ hai kỷ lục cùng lúc: thử dãy giảm dần và dãy có số bằng nhau.'
  },
  {
    id: 'dem-tu', stage: 0, title: 'Đếm từ', tag: 'Vào/ra',
    task: 'Cho một dòng chữ. Đếm xem dòng có bao nhiêu từ. Từ là một nhóm ký tự liền nhau không chứa dấu cách.',
    rules: '1 đến 40 ký tự, gồm chữ, số và dấu cách, có ít nhất một từ',
    fields: [{ key: 's', label: 'Dòng chữ của bạn', value: 'hoc lap trinh' }],
    parse: ({ s }) => (!/^[\p{L}\p{N} ]*$/u.test(s) ? { error: 'Chỉ dùng chữ cái, chữ số và dấu cách.' } : !s.trim() ? { error: 'Cần ít nhất một từ.' } : [...s].length > 40 ? { error: 'Không quá 40 ký tự.' } : { s }),
    wrong: ({ s }) => s.split(' ').length,
    right: ({ s }) => s.split(' ').filter(Boolean).length,
    stdin: ({ s }) => s + '\n',
    size: ({ s }) => [...s].length, unit: 'ký tự', par: 2,
    detail: ({ s }) => [`Dòng bạn nhập, với ␣ là dấu cách: ${s.replaceAll(' ', '␣')}`],
    cpp: `string s;
getline(cin, s);
int dem = 1;
for (char c : s)
    if (c == ' ') dem++;
cout << dem;`,
    hints: ['Code đếm từ, hay đếm một thứ khác rồi suy ra số từ?', 'Có phải dấu cách nào cũng nằm giữa đúng hai từ không?', 'Thử đặt dấu cách ở đầu hoặc cuối dòng, hoặc hai dấu cách liền nhau.'],
    why: 'Code đếm dấu cách rồi cộng 1. Cách này chỉ đúng khi giữa hai từ có đúng một dấu cách, và không có dấu cách thừa ở đầu hay cuối dòng.',
    fix: 'Đọc từng từ: string w; while (cin >> w) dem++; với dem bắt đầu từ 0. cin >> tự bỏ qua mọi dấu cách thừa.',
    sign: 'Tách từ bằng cách đếm dấu cách: thử hai dấu cách liền nhau và dấu cách ở cuối dòng.'
  },
  {
    id: 'co-so-am', stage: 0, title: 'Có số âm không', tag: 'Vào/ra',
    task: 'Có nhiều dãy số. Với mỗi dãy, in CO nếu dãy có số âm, KHONG nếu không có.',
    rules: '1 đến 5 dãy, mỗi dãy 1 đến 6 số, mỗi số từ −100 đến 100. Số dãy t và độ dài n của từng dãy được thêm tự động',
    fields: [{ key: 'v', label: 'Mỗi dòng một dãy', value: '3 8 5\n4 -2', lines: true }],
    parse: f => {
      const l = f.v.trim().split('\n'), v = []; if (l.length > 5) return { error: 'Không quá 5 dãy.' };
      for (const [i, x] of l.entries()) { const a = list(x, { max: 6, lo: -100, hi: 100 }); if (typeof a === 'string') return { error: `Dòng ${i + 1}: ${a}` }; v.push(a); }
      return { v };
    },
    wrong: p => breakEarly(p).got,
    right: ({ v }) => v.map(a => (a.some(x => x < 0) ? 'CO' : 'KHONG')).join(' '),
    stdin: ({ v }) => `${v.length}\n${v.map(a => `${a.length}\n${a.join(' ')}\n`).join('')}`,
    size: ({ v }) => v.flat().length, unit: 'số', par: 3,
    detail: p => breakEarly(p).lost.map(([i, n]) => `Ở dãy ${i}, code lấy n = ${n} từ một số còn sót, không phải từ độ dài thật của dãy.`),
    cpp: `int t;
cin >> t;
while (t--) {
    int n = 0, x = 0;
    bool am = false;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> x;
        if (x < 0) {
            am = true;
            break;
        }
    }
    cout << (am ? "CO" : "KHONG") << " ";
}`,
    hints: ['break dừng vòng lặp. Những số chưa đọc của dãy đó đi đâu?', 'Lệnh cin >> n của dãy sau sẽ gặp số nào trước tiên?', 'Đặt số âm ở đầu dãy thứ nhất, sau nó còn số khác. Dãy thứ hai cũng có số âm.'],
    why: 'break bỏ dở việc đọc. Các số còn lại vẫn nằm trong input, nên dãy sau đọc nhầm chúng thành n của mình.',
    fix: 'Bỏ break để đọc hết dãy, hoặc đọc cả dãy vào vector trước rồi mới xét.',
    sign: 'Nhiều bộ dữ liệu mà có break hay return khi đang đọc: phần chưa đọc sẽ lẫn sang bộ sau.'
  },
  {
    id: 'trung-binh', stage: 0, title: 'Trung bình cộng', tag: 'Tràn số',
    task: 'Cho một dãy số nguyên không âm. In ra trung bình cộng, bỏ phần lẻ.',
    rules: '1 đến 10 số, mỗi số từ 0 đến 1.000.000.000, viết liền không dấu chấm',
    fields: [{ key: 'a', label: 'Dãy số của bạn', value: '4 8 7' }],
    parse: f => { const a = list(f.a, { max: 10, lo: 0, hi: 1e9 }); return typeof a === 'string' ? { error: a } : { a }; },
    wrong: ({ a }) => Math.trunc(a.reduce((s, x) => (s + x) | 0, 0) / a.length),
    right: ({ a }) => Math.floor(a.reduce((s, x) => s + x, 0) / a.length),
    stdin: ({ a }) => `${a.length}\n${a.join(' ')}\n`,
    size: ({ a }) => a.length, unit: 'số', par: 3,
    cpp: `int n;
cin >> n;
int tong = 0;
for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    tong += x;
}
cout << tong / n;`,
    hints: ['Trung bình cộng luôn nằm giữa số nhỏ nhất và số lớn nhất. Còn tổng thì sao?', 'int chỉ chứa được tới 2.147.483.647.', 'Mỗi số được phép tới 1 tỷ. Cần mấy số như vậy để tổng vượt giới hạn?'],
    why: 'Trung bình cộng thì nhỏ, nhưng tổng ở giữa đường có thể tới 10 tỷ. int không chứa nổi, nên tong thành một số sai.',
    fix: 'Khai báo long long tong = 0.',
    sign: 'Đáp án nhỏ không có nghĩa là các số ở giữa cũng nhỏ. Ước lượng cả biến tổng.'
  },
  {
    id: 'bat-tay', stage: 0, title: 'Bắt tay', tag: 'Tràn số',
    task: 'Có n học sinh, mỗi cặp bắt tay đúng một lần. In ra số cái bắt tay.',
    rules: 'n từ 1 đến 60.000, viết liền không dấu chấm. Đáp án lớn nhất là 1.799.970.000, vẫn vừa int',
    fields: [{ key: 'n', label: 'Số học sinh n', value: '10', small: true }],
    parse: f => { const n = list(f.n, { max: 1, lo: 1, hi: 60000 }); return typeof n === 'string' ? { error: 'n phải là một số từ 1 đến 60000, viết liền không dấu chấm.' } : { n: n[0] }; },
    wrong: ({ n }) => Math.trunc(Math.imul(n, n - 1) / 2),
    right: ({ n }) => n * (n - 1) / 2,
    stdin: ({ n }) => `${n}\n`,
    size: ({ n }) => n, unit: 'học sinh', par: 46342,
    cpp: `int n;
cin >> n;
int dem = n * (n - 1) / 2;
cout << dem;`,
    hints: ['Đáp án vừa int. Nhưng máy tính nó qua mấy bước?', 'Trước khi chia 2, máy phải nhân n * (n - 1) đã.', 'Tìm n để n × (n − 1) lớn hơn 2.147.483.647. Căn bậc hai của số đó khoảng 46.341.'],
    why: 'Máy nhân trước, chia sau. n * (n - 1) lớn gấp đôi đáp án, nên nó tràn trong khi đáp án vẫn vừa int.',
    fix: 'Viết 1LL * n * (n - 1) / 2 để phép nhân làm bằng long long.',
    sign: 'Có nhân rồi mới chia: kiểm tra số ở giữa, đừng chỉ kiểm tra đáp án.'
  },
  {
    id: 'so-nguyen-to', stage: 1, title: 'Số nào chậm nhất', tag: 'Độ phức tạp',
    task: 'In CO nếu n là số nguyên tố, KHONG nếu không phải. Code tính đúng, nhưng bị dừng khi chạy quá 100 bước. Tìm n làm code quá giờ.',
    rules: 'n là số nguyên từ 2 đến 2.000',
    fields: [{ key: 'n', label: 'Số n', value: '1000', small: true }],
    parse: f => { const s = f.n.trim(); return /^\d{1,4}$/.test(s) && +s >= 2 && +s <= 2000 ? { n: +s } : { error: 'n phải là một số nguyên từ 2 đến 2000.' }; },
    wrong: ({ n }) => thuUoc(n).ra,
    right: ({ n }) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return 'KHONG'; return 'CO'; },
    stdin: ({ n }) => n + '\n', size: ({ n }) => n, amount: s => `n = ${s}`, par: 103,
    detail: ({ n }) => { const { b, ra } = thuUoc(n); return [ra === 'QUA GIO' ? 'Code bị dừng sau 100 bước.' : `Code chạy ${b} bước rồi có đáp án.`]; },
    cpp: `int n;
cin >> n;
int buoc = 0;
bool nt = true;
for (int i = 2; i < n; i++) {
    buoc++;
    if (buoc > 100) {
        cout << "QUA GIO";
        return 0;
    }
    if (n % i == 0) {
        nt = false;
        break;
    }
}
cout << (nt ? "CO" : "KHONG");`,
    hints: ['n = 1000 là số lớn, mà code chỉ chạy 1 bước. Vì sao?', 'Vòng lặp dừng ngay khi gặp ước đầu tiên. Số nào không có ước nào để dừng sớm?', 'Thử một số nguyên tố lớn hơn 100.'],
    why: 'Code dừng ngay khi gặp ước đầu tiên, nên phần lớn các số chạy rất nhanh. Với số nguyên tố thì không có ước nào, và vòng lặp phải chạy tới tận n - 1.',
    fix: 'Chỉ thử i tới khi i * i > n. Khi đó mọi n tới 2.000 đều cần không quá 43 bước.',
    sign: 'Code có break: đừng đo tốc độ bằng input dễ. Hãy tìm input làm break không bao giờ xảy ra.'
  },
  {
    id: 'sap-xep-chen', stage: 1, title: 'Dãy nào mệt nhất', tag: 'Độ phức tạp',
    task: 'Sắp xếp dãy số tăng dần. Code tính đúng, nhưng bị coi là quá giờ khi đổi chỗ quá 20 lần. Tìm dãy làm code quá giờ.',
    rules: '1 đến 10 số, mỗi số từ −100 đến 100',
    fields: [{ key: 'a', label: 'Dãy số của bạn', value: '1 2 3 4 5 6 7 8 9 10' }],
    parse: f => { const a = list(f.a, { max: 10, lo: -100, hi: 100 }); return typeof a === 'string' ? { error: a } : { a }; },
    wrong: ({ a }) => { const r = xepChen(a); return r.b > 20 ? 'QUA GIO' : r.a.join(' '); },
    right: ({ a }) => [...a].sort((x, y) => x - y).join(' '),
    stdin: ({ a }) => `${a.length}\n${a.join(' ')}\n`,
    size: ({ a }) => a.length, unit: 'số', par: 7,
    detail: ({ a }) => [`Code đổi chỗ ${xepChen(a).b} lần.`],
    cpp: `int n;
cin >> n;
vector<int> a(n);
for (int i = 0; i < n; i++) cin >> a[i];
int buoc = 0;
for (int i = 1; i < n; i++)
    for (int j = i; j > 0 && a[j - 1] > a[j]; j--) {
        swap(a[j - 1], a[j]);
        buoc++;
    }
if (buoc > 20) cout << "QUA GIO";
else for (int x : a) cout << x << " ";`,
    hints: ['Dãy 10 số đã xếp sẵn không cần đổi chỗ lần nào. Dãy nào thì ngược lại?', 'Mỗi số bị đẩy sang trái qua mọi số lớn hơn nó.', 'Thử một dãy giảm dần.'],
    why: 'Với dãy giảm dần, số thứ hai đổi chỗ 1 lần, số thứ ba 2 lần, số thứ n là n - 1 lần. Tổng cộng n(n - 1)/2 lần: với 7 số đã là 21, với 200.000 số là 20 tỷ.',
    fix: 'Dùng sort(a.begin(), a.end()). Hàm này cần khoảng n log n bước với mọi dãy.',
    sign: 'Đo tốc độ của code sắp xếp: thử dãy tăng dần, giảm dần và dãy toàn số bằng nhau.'
  },
  {
    id: 'dem-bo-ba', stage: 1, title: 'Đếm bộ ba', tag: 'Vét cạn',
    task: 'Cho một dãy số. Đếm số cách chọn ba số ở ba vị trí khác nhau có tổng bằng S. Đổi thứ tự ba vị trí thì vẫn là một cách.',
    rules: '3 đến 10 số, mỗi số từ −20 đến 20. S từ −60 đến 60',
    fields: [{ key: 'a', label: 'Dãy số của bạn', value: '1 2 3 4' }, { key: 's', label: 'Tổng S', value: '6', small: true }],
    parse: f => { const a = list(f.a, { min: 3, max: 10, lo: -20, hi: 20 }), s = nums(f.s); return typeof a === 'string' ? { error: a } : !s || s.length !== 1 || Math.abs(s[0]) > 60 ? { error: 'S phải là một số nguyên từ -60 đến 60.' } : { a, S: s[0] }; },
    wrong: ({ a, S }) => { let r = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j; k < a.length; k++) if (a[i] + a[j] + a[k] === S) r++; return r; },
    right: ({ a, S }) => { let r = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) if (a[i] + a[j] + a[k] === S) r++; return r; },
    stdin: ({ a, S }) => `${a.length} ${S}\n${a.join(' ')}\n`,
    size: ({ a }) => a.length, unit: 'số', par: 3,
    cpp: `int n, S;
cin >> n >> S;
vector<int> a(n);
for (int i = 0; i < n; i++) cin >> a[i];
int dem = 0;
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
        for (int k = j; k < n; k++)
            if (a[i] + a[j] + a[k] == S) dem++;
cout << dem;`,
    hints: ['So ba vòng lặp với nhau. Vòng nào bắt đầu khác hai vòng kia?', 'k có thể bằng j. Khi đó a[j] được cộng mấy lần?', 'Chọn S bằng một số cộng với hai lần số đứng sau nó.'],
    why: 'Vòng k bắt đầu từ j chứ không phải j + 1, nên code đếm cả trường hợp dùng một số hai lần.',
    fix: 'Cho k bắt đầu từ j + 1.',
    sign: 'Chọn các vị trí khác nhau: mỗi vòng lặp bắt đầu ngay sau vòng ngoài nó, i < j < k.'
  },
  {
    id: 'chia-hai-phan', stage: 1, title: 'Chia hai phần', tag: 'Vét cạn',
    task: 'Chia các gói kẹo thành hai phần sao cho chênh lệch nhỏ nhất. Code xét từ gói lớn đến gói nhỏ, luôn bỏ vào phần đang ít hơn. In ra chênh lệch.',
    rules: '1 đến 8 gói, mỗi gói từ 1 đến 50 viên',
    fields: [{ key: 'v', label: 'Số kẹo của từng gói', value: '8 7 6 5' }],
    parse: f => { const v = list(f.v, { max: 8, lo: 1, hi: 50 }); return typeof v === 'string' ? { error: v } : { v }; },
    wrong: ({ v }) => lech(greedy(v)), right: ({ v }) => lech(bestSplit(v)),
    stdin: ({ v }) => `${v.length}\n${v.join(' ')}\n`,
    size: ({ v }) => v.length, unit: 'gói', par: 5,
    detail: ({ v }) => { const g = greedy(v), b = bestSplit(v); return [`Code chia: ${viet(g)}.`, ...(lech(b) < lech(g) ? [`Có thể chia: ${viet(b)}.`] : [])]; },
    cpp: `int n;
cin >> n;
vector<int> a(n);
for (int i = 0; i < n; i++) cin >> a[i];
sort(a.rbegin(), a.rend());
int p = 0, q = 0;
for (int x : a) {
    if (p <= q) p += x;
    else q += x;
}
cout << abs(p - q);`,
    hints: ['Hai gói lớn nhất luôn bị tách ra hai bên. Có khi nào chúng nên nằm cùng một bên?', 'Với 4 gói trở xuống, cách này luôn đúng. Hãy thử 5 gói.', 'Tìm hai gói bằng nhau có tổng bằng tổng của ba gói nhỏ hơn.'],
    why: 'Code tách hai gói lớn nhất ra hai bên và không bao giờ xét lại. Có khi để chúng cùng một bên mới cân.',
    fix: 'Với ít gói, thử mọi cách chia: n gói có 2 mũ n cách. Khi n tới 20, đó mới là khoảng 1 triệu cách.',
    sign: 'Cách làm "mỗi bước chọn cái có vẻ tốt nhất" chưa được chứng minh: so với vét cạn trên dữ liệu nhỏ.'
  },
  {
    id: 'xep-nhu-chu', stage: 2, title: 'Xếp số như xếp chữ', tag: 'Sắp xếp',
    task: 'In các số theo thứ tự tăng dần. Code của một bạn đọc các số vào kiểu string rồi gọi sort.',
    rules: '1 đến 8 số, mỗi số từ 0 đến 1.000',
    fields: [{ key: 'a', label: 'Dãy số của bạn', value: '35 12 20' }],
    parse: f => { const a = list(f.a, { max: 8, lo: 0, hi: 1000 }); return typeof a === 'string' ? { error: a } : { a }; },
    wrong: ({ a }) => a.map(String).sort().join(' '), right: ({ a }) => [...a].sort((x, y) => x - y).join(' '),
    stdin: ({ a }) => `${a.length}\n${a.join(' ')}\n`,
    size: ({ a }) => a.length, unit: 'số', par: 2,
    cpp: `int n;
cin >> n;
vector<string> a(n);
for (int i = 0; i < n; i++) cin >> a[i];
sort(a.begin(), a.end());
for (string x : a) cout << x << " ";`,
    hints: ['Máy so hai chuỗi như thế nào? Hãy nghĩ tới thứ tự các từ trong từ điển.', 'Trong từ điển, "an" đứng trước "b" dù dài hơn. Với chuỗi số thì sao?', 'Thử hai số có số chữ số khác nhau.'],
    why: 'Hai chuỗi được so từng ký tự từ trái sang. "10" đứng trước "9" vì ký tự 1 nhỏ hơn ký tự 9, không cần biết số nào lớn hơn.',
    fix: 'Đọc vào vector<int>. Khi đó sort so theo giá trị.',
    sign: 'Số được lưu ở kiểu chuỗi: thử hai số có độ dài khác nhau.'
  },
  {
    id: 'ai-dung-dau', stage: 2, title: 'Ai đứng đầu', tag: 'Sắp xếp',
    task: 'Cho điểm của các bạn số 1, 2, 3, … In số thứ tự các bạn theo điểm từ cao xuống thấp. Hai bạn bằng điểm thì bạn có số thứ tự nhỏ hơn đứng trước. Trong code, pair là một cặp hai giá trị: first là điểm, second là số thứ tự. Khi so hai pair, máy so first trước, bằng nhau mới so second.',
    rules: '1 đến 8 bạn, điểm từ 0 đến 100',
    fields: [{ key: 'a', label: 'Điểm của bạn 1, 2, 3, …', value: '70 95 80' }],
    parse: f => { const a = list(f.a, { max: 8, lo: 0, hi: 100 }); return typeof a === 'string' ? { error: a } : { a }; },
    wrong: ({ a }) => a.map((x, i) => i).sort((i, j) => a[j] - a[i] || j - i).map(i => i + 1).join(' '),
    right: ({ a }) => a.map((x, i) => i).sort((i, j) => a[j] - a[i] || i - j).map(i => i + 1).join(' '),
    stdin: ({ a }) => `${a.length}\n${a.join(' ')}\n`,
    size: ({ a }) => a.length, unit: 'bạn', par: 2,
    cpp: `int n;
cin >> n;
vector<pair<int,int>> v(n);   // (điểm, số thứ tự)
for (int i = 0; i < n; i++) {
    cin >> v[i].first;
    v[i].second = i + 1;
}
sort(v.rbegin(), v.rend());   // xếp giảm dần
for (auto p : v) cout << p.second << " ";`,
    hints: ['sort so hai pair thế nào khi phần đầu bằng nhau?', 'Khi bằng điểm, nó so tiếp số thứ tự. Nhưng đang xếp theo chiều nào?', 'Cho hai bạn bằng điểm nhau.'],
    why: 'Xếp giảm dần áp dụng cho cả pair: điểm giảm dần, và khi bằng điểm thì số thứ tự cũng giảm dần. Đề lại cần số thứ tự tăng dần.',
    fix: 'Lưu (-điểm, số thứ tự) rồi xếp tăng dần, hoặc tự viết hàm so sánh.',
    sign: 'Xếp theo nhiều tiêu chí: luôn thử hai phần tử bằng nhau ở tiêu chí đầu.'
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
