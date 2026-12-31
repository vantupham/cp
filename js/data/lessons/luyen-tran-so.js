// Bốn bài luyện về tràn số. Mỗi bài có một câu đoán trước (predict), rồi tới phần viết code.
import { fmt } from '../../dom.js';
import { rand } from '../random.js';

const VIET = '    // Viết phần của bạn ở đây\n\n\n';
const khung = doc => `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n${doc}\n${VIET}}\n`;
const mau = (starter, code) => starter.replace(VIET, code + '\n');
const tests = (ds, solve) => () => ds().map(t => ({ ...t, stdin: t.doc, want: String(solve(t)) }));

// 1. Đổi ngày ra mili giây
const ngay = {};
ngay.solve = ({ d }) => d * 86400000; // tối đa 8,64 × 10^13, nhỏ hơn 2^53
ngay.starter = khung('    int d;\n    cin >> d;\n');
const D = (sub, d) => ({ sub, d, doc: `${d}\n` });

// 2. Đếm cặp bằng nhau
const cap = {};
cap.solve = ({ a }) => { const c = new Map(); let r = 0; for (const x of a) { const k = c.get(x) || 0; r += k; c.set(x, k + 1); } return r; };
cap.starter = khung('    int n;\n    cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n');
const C = (sub, a) => ({ sub, a, doc: `${a.length}\n${a.join(' ')}\n` });

// 3. So sánh hai phân số
const phanSo = {};
phanSo.solve = ({ v: [a, b, c, d] }) => { const x = BigInt(a) * BigInt(d), y = BigInt(c) * BigInt(b); return x < y ? '<' : x > y ? '>' : '='; };
phanSo.starter = khung('    // so sánh a/b với c/d\n    int a, b, c, d;\n    cin >> a >> b >> c >> d;\n');
const F = (sub, ...v) => ({ sub, v, doc: `${v[0]} ${v[1]}\n${v[2]} ${v[3]}\n` });

// 4. Tích ba số chia lấy dư
const du = {};
du.solve = ({ v: [a, b, c, m] }) => BigInt(a) * BigInt(b) * BigInt(c) % BigInt(m);
du.starter = khung('    int a, b, c, m;\n    cin >> a >> b >> c >> m;\n');
const M = (sub, ...v) => ({ sub, v, doc: v.join(' ') + '\n' });

const io = (input, output, vao, ra) => `<div class="io"><div><h2>Input</h2><p>${input}</p><pre>${vao}</pre></div>
    <div><h2>Output</h2><p>${output}</p><pre>${ra}</pre></div></div>`;
const max = v => Math.max(...v);

export const practices = {
  'doi-mili-giay': {
    id: 'doi-mili-giay', title: 'Đổi ngày ra mili giây',
    statement: `<p>Một ngày có 24 giờ, một giờ có 60 phút, một phút có 60 giây, một giây có 1.000 mili giây. Hỏi d ngày bằng bao nhiêu mili giây?</p>
    ${io('Một số nguyên d.', 'Số mili giây trong d ngày.', '1', '86400000')}
    <p>Giới hạn: 1 ≤ d ≤ 1.000.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'd là int và bằng 1.000.000. Dòng nào tính đúng?', options: [
      ['long long ms = d * 24 * 60 * 60 * 1000;', false, 'Mọi thừa số đều là int, nên cả dãy nhân làm bằng int. Kết quả thật là 86.400 tỷ, đã tràn trước khi cất vào ms.'],
      ['long long ms = d * 24 * 60 * 60 * 1000LL;', false, 'C++ nhân từ trái sang phải. d * 24 * 60 * 60 là 86,4 tỷ, đã tràn trước khi gặp 1000LL.'],
      ['long long ms = 1LL * d * 24 * 60 * 60 * 1000;', true, '1LL đứng đầu nên phép nhân đầu tiên đã là 64 bit, và mọi phép sau đều theo nó.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'd ≤ 24', ok: t => t.d <= 24 }, { points: 30, text: 'd ≤ 20.000', ok: t => t.d <= 20000 }, { points: 30, text: 'd ≤ 1.000.000', ok: t => t.d <= 1e6 }],
      makeTests: tests(() => [D(0, 1), D(0, 7), D(0, 24), D(1, 25), D(1, 365), D(1, 20000), D(2, 24856), D(2, 123456), D(2, 1e6)], ngay.solve),
      sample: { stdin: '1\n', want: '86400000' }, starter: ngay.starter, solution: mau(ngay.starter, '    cout << 1LL * d * 24 * 60 * 60 * 1000 << "\\n";   // 1LL đứng đầu'),
      describe: t => `d = ${fmt(t.d)}`, overflowHint: 'Một phép nhân ở giữa đã vượt int. Phép nhân làm từ trái sang phải, nên thừa số long long phải đứng đầu.'
    },
    tips: ['Đáp án lớn nhất là 86.400 tỷ, cần long long.', 'Các hằng số như 24 và 1000 cũng là int.', 'Viết 1LL * ở đầu dãy nhân.'],
    after: 'Dãy nhân được tính từ trái sang phải, nên vị trí của thừa số long long cũng quan trọng.'
  },
  'dem-cap': {
    id: 'dem-cap', title: 'Đếm cặp bằng nhau',
    statement: `<p>Cho dãy gồm n số nguyên. Hãy đếm số cặp vị trí i &lt; j mà hai số ở đó bằng nhau.</p>
    ${io('Dòng 1: n.<br>Dòng 2: n số nguyên của dãy.', 'Số cặp bằng nhau.', '5\n2 7 2 2 7', '4')}
    <p>Giới hạn: 1 ≤ n ≤ 200.000. Mỗi số từ 1 đến 1.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'Dãy có 200.000 số giống hệt nhau. Có bao nhiêu cặp?', options: [
      ['200.000', false, 'Đó là số phần tử. Mỗi phần tử còn ghép được với rất nhiều phần tử khác.'],
      ['Khoảng 20 tỷ', true, 'n(n − 1)/2 với n = 200.000 là khoảng 20 tỷ. Dữ liệu toàn số nhỏ, nhưng đáp án vượt xa int.'],
      ['Khoảng 40 tỷ', false, 'Bạn đang đếm mỗi cặp hai lần. Cặp (i, j) và (j, i) chỉ là một.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'n ≤ 1.000', ok: t => t.a.length <= 1000 }, { points: 30, text: 'Đáp án không quá 1 tỷ', ok: t => cap.solve(t) <= 1e9 }, { points: 30, text: 'Không ràng buộc thêm', ok: () => true }].map(s => ({ ...s, ok: t => t.a.length <= 200000 && s.ok(t) })),
      makeTests: tests(() => [C(0, [2, 7, 2, 2, 7]), C(0, [5]), C(0, Array(1000).fill(1)), C(0, rand(11, 1000, 1, 30)),
        C(1, rand(12, 200000, 1, 1000)), C(1, rand(13, 200000, 1, 50)), C(2, Array(200000).fill(1000)), C(2, rand(14, 200000, 1, 3))], cap.solve),
      sample: { stdin: '5\n2 7 2 2 7\n', want: '4' }, starter: cap.starter,
      solution: mau(cap.starter, '    vector<long long> dem(1001);\n    long long ans = 0;\n    for (int x : a) {\n        ans += dem[x];   // ghép x với mọi số bằng nó đứng trước\n        dem[x]++;\n    }\n    cout << ans << "\\n";'),
      size: t => t.a.length, slowHint: 'Duyệt mọi cặp cần khoảng 20 tỷ bước. Mỗi số chỉ từ 1 đến 1.000, thử đếm xem mỗi giá trị đã gặp mấy lần.',
      describe: t => t.a.length <= 10 ? `Dãy ${t.a.join(', ')}` : `Dãy ${fmt(t.a.length)} số`, overflowHint: 'Số cặp có thể tới khoảng 20 tỷ. Xem kiểu của biến đáp án, và cả phép nhân nếu bạn tính k * (k - 1) / 2.'
    },
    tips: ['Đi từ trái sang phải. Số x vừa gặp ghép được với bao nhiêu số đứng trước?', 'Dùng mảng dem[1001] để nhớ mỗi giá trị đã gặp mấy lần.', 'Với mỗi x: cộng dem[x] vào đáp án, rồi tăng dem[x]. Đáp án là long long.'],
    after: 'Dữ liệu nhỏ vẫn có thể cho đáp án lớn. Đếm cặp thì luôn thử với n lớn nhất và mọi số giống nhau.'
  },
  'so-sanh-phan-so': {
    id: 'so-sanh-phan-so', title: 'So sánh hai phân số',
    statement: `<p>Cho hai phân số a/b và c/d. Hãy so sánh chúng.</p>
    ${io('Dòng 1: a và b.<br>Dòng 2: c và d.', 'In &lt; nếu a/b nhỏ hơn, &gt; nếu a/b lớn hơn, = nếu bằng nhau.', '1 2\n2 3', '&lt;')}
    <p>Giới hạn: a, b, c, d từ 1 đến 1.000.000.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'Tính a/b và c/d bằng double rồi so sánh thì sao?', options: [
      ['Đúng với mọi test', false, 'Thử 999999998/999999999 và 999999999/1000000000. Hai số này chỉ lệch nhau khoảng 1 phần tỷ tỷ.'],
      ['Sai khi hai phân số rất gần nhau', true, 'double chỉ giữ khoảng 15 đến 17 chữ số, nên hai phân số lệch nhau ở chữ số thứ 18 bị coi là bằng nhau. Hãy so sánh bằng số nguyên.'],
      ['Không chạy được vì a, b là số nguyên', false, 'Ép kiểu sang double thì vẫn chạy. Vấn đề là kết quả chỉ gần đúng.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'Mọi số không quá 40.000', ok: t => max(t.v) <= 40000 }, { points: 60, text: 'Mọi số không quá 1 tỷ', ok: t => max(t.v) <= 1e9 }],
      makeTests: tests(() => [F(0, 1, 2, 2, 3), F(0, 2, 4, 3, 6), F(0, 40000, 39999, 39999, 39998), F(0, 7, 3, 9, 4),
        F(1, 1e9, 1, 1, 1e9), F(1, 999999998, 999999999, 999999999, 1e9), F(1, 999999999, 1e9, 999999998, 999999999), F(1, 5e8, 1e9, 1, 2), F(1, 70000, 60000, 65000, 55000)], phanSo.solve),
      sample: { stdin: '1 2\n2 3\n', want: '<' }, starter: phanSo.starter,
      solution: mau(phanSo.starter, '    long long trai = (long long)a * d;\n    long long phai = (long long)c * b;\n    if (trai < phai) cout << "<\\n";\n    else if (trai > phai) cout << ">\\n";\n    else cout << "=\\n";'),
      describe: t => `${fmt(t.v[0])}/${fmt(t.v[1])} và ${fmt(t.v[2])}/${fmt(t.v[3])}`, overflowHint: 'Tích chéo có thể tới 1 tỷ tỷ, vượt int nhưng vừa long long. Ép kiểu trước khi nhân, ở cả hai vế.'
    },
    tips: ['Mọi số đều dương, nên a/b < c/d đúng khi và chỉ khi a × d < c × b.', 'Tích lớn nhất là 10¹⁸, vừa long long.', 'Ép kiểu ở cả hai tích, không chỉ một bên.'],
    after: 'So sánh phân số thì nhân chéo bằng số nguyên. Không chia, không sai số.'
  },
  'tich-chia-du': {
    id: 'tich-chia-du', title: 'Tích ba số chia lấy dư',
    statement: `<p>Cho bốn số nguyên a, b, c, m. Hãy tính số dư khi chia a × b × c cho m.</p>
    ${io('Bốn số a, b, c, m.', 'Số dư của a × b × c khi chia cho m.', '5 6 7 100', '10')}
    <p>Giới hạn: a, b, c, m từ 1 đến 1.000.000.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'Tích của ba số lớn nhất là khoảng bao nhiêu?', options: [
      ['3 tỷ', false, 'Đó là tổng của ba số.'],
      ['10¹⁸, vừa long long', false, 'Đó mới là tích của hai số. Còn một số nữa.'],
      ['10²⁷, long long cũng không chứa nổi', true, 'long long chỉ tới khoảng 9,2 × 10¹⁸. Lần này đổi kiểu là chưa đủ, phải giữ cho số ở giữa luôn nhỏ.']
    ] },
    problem: {
      subtasks: [{ points: 30, text: 'a, b, c ≤ 1.000', ok: t => max(t.v.slice(0, 3)) <= 1000 }, { points: 30, text: 'a, b, c ≤ 1.000.000', ok: t => max(t.v.slice(0, 3)) <= 1e6 }, { points: 40, text: 'Không ràng buộc thêm', ok: t => max(t.v) <= 1e9 }],
      makeTests: tests(() => [M(0, 5, 6, 7, 100), M(0, 1000, 1000, 1000, 999), M(0, 12, 1, 1, 12), M(1, 2000, 2000, 2000, 7), M(1, 1e6, 1e6, 1e6, 999999937), M(1, 123456, 654321, 999999, 1000003),
        M(2, 1e9, 1e9, 1e9, 999999937), M(2, 999999999, 999999998, 999999997, 1e9), M(2, 1e9, 1e9, 10, 7), M(2, 999999999, 1e9, 999999999, 998244353)], du.solve),
      sample: { stdin: '5 6 7 100\n', want: '10' }, starter: du.starter,
      solution: mau(du.starter, '    long long r = (long long)a * b % m;   // nhỏ hơn m, tức không quá 1 tỷ\n    r = r * c % m;\n    cout << r << "\\n";'),
      describe: t => `a = ${fmt(t.v[0])}, b = ${fmt(t.v[1])}, c = ${fmt(t.v[2])}, m = ${fmt(t.v[3])}`, overflowHint: 'Tích hai số int cần long long, còn tích ba số thì long long cũng không chứa nổi. Lấy dư ngay sau mỗi phép nhân.'
    },
    tips: ['Số dư của một tích không đổi nếu thay một thừa số bằng số dư của nó.', 'Tính r = a × b % m trước. Khi đó r nhỏ hơn m.', 'r × c không quá 10¹⁸, vừa long long. Lấy dư lần nữa là xong.'],
    after: 'Khi đáp án chỉ cần số dư, hãy lấy dư sau mỗi phép nhân để số ở giữa không bao giờ quá lớn.'
  }
};
