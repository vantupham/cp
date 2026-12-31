// Thử thách chặng 0: sửa 5 chương trình lỗi.
// bugs: mỗi lỗi có at (các dòng được tính là chỉ đúng) và why. innocent: vì sao những dòng còn lại không sai.
import { fmt } from '../../dom.js';
import { rand } from '../random.js';
import { tests, io } from '../practice.js';
import { levelUrl } from '../levels.js';

const code = than => `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n${than.trim().split('\n').map(l => '    ' + l).join('\n')}\n}\n`;
const thay = (s, ...cap) => cap.reduce((r, [a, b]) => { if (r.split(a).length !== 2) throw new Error('thay: ' + a); return r.replace(a, () => b); }, s);
const bai = id => `bai-hoc.html?id=${id}`, day = a => `${a.length}\n${a.join(' ')}\n`, D = (sub, a) => ({ sub, a, doc: day(a) }), ta = a => (a.length <= 8 ? `Dãy ${a.join(', ')}` : `Dãy ${fmt(a.length)} số`);

const amHon = code(`int n;
cin >> n;
vector<int> t(n);
for (int i = 0; i < n; i++) cin >> t[i];
int dem = 0;
for (int i = 0; i < n; i++) {
    if (t[i + 1] > t[i]) dem++;
}
cout << dem << "\\n";`);

const leLon = code(`int n;
cin >> n;
bool co = false;
int best = 0;
for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    if (x % 2 == 1) {
        if (!co || x > best) best = x;
        co = true;
    }
}
if (co) cout << best << "\\n";
else cout << "KHONG\\n";`);

const S = (sub, ...v) => ({ sub, v, doc: `${v.length}\n${v.join('\n')}\n` });
const TU = ['Dat', 'rung', 'phuong', 'Nam', 'De', 'men', 'phieu', 'luu', 'ky', 'Tat', 'den'];
const sach = (seed, n) => { const r = rand(seed, n * 5, 0, TU.length - 1); return Array.from({ length: n }, (_, i) => r.slice(i * 5, i * 5 + 1 + i % 4).map(k => TU[k]).join(' ')); };
const tenSach = code(`int n;
cin >> n;
string dai = "";
for (int i = 0; i < n; i++) {
    string s;
    getline(cin, s);
    if (s.size() > dai.size()) dai = s;
}
cout << dai << "\\n";`);

const thang = s => { let d = 0, b = 0; for (const c of s) { d = c === 'T' ? d + 1 : 0; b = Math.max(b, d); } return b; };
const tran = (seed, n) => rand(seed, n, 0, 3).map(k => 'TTHB'[k]).join('');
const doiBong = code(`int q;
cin >> q;
int dem = 0, best = 0;
while (q--) {
    string s;
    cin >> s;
    for (char c : s) {
        if (c == 'T') dem++;
        else dem = 0;
        best = max(best, dem);
    }
    cout << best << "\\n";
}`);

const M = (sub, ...v) => ({ sub, v, doc: `${v.length}\n${v.map(x => x.join(' ')).join('\n')}\n` });
const tong = v => v.reduce(([s, t], [a, b]) => [s + BigInt(a), t + BigInt(a) * BigInt(b)], [0n, 0n]);
const gia = ({ v }) => { const [s, t] = tong(v), r = (t * 200n + s) / (2n * s); return `${r / 100n}.${String(r % 100n).padStart(2, '0')}`; };
const mua = (seed, n, m) => { const r = rand(seed, 2 * n, 1, m); return Array.from({ length: n }, (_, i) => [r[2 * i], r[2 * i + 1]]); };
const okMua = t => { const [s, x] = tong(t.v); return t.v.length <= 1000 && t.v.flat().every(y => y >= 1 && y <= 1e6) && (x * 200n) % (2n * s) !== s; };
const vuaInt = t => t.v.every(([a, b]) => a * b < 2 ** 31), chiaHet = t => { const [s, x] = tong(t.v); return x % s === 0n; };
const giaTB = code(`int n;
cin >> n;
int soLuong = 0;
long long tien = 0;
for (int i = 0; i < n; i++) {
    int a, b;
    cin >> a >> b;
    soLuong += a;
    tien += a * b;
}
double tb = tien / soLuong;
cout << fixed << setprecision(2) << tb << "\\n";`);

const DOC_N = 'Khai báo và đọc n như vậy là đúng.';
export const lesson = {
  id: 'thu-thach-0', title: 'Sửa 5 chương trình lỗi',
  statement: '<p>Một bạn cùng lớp nhờ bạn xem giúp 5 chương trình. Chương trình nào cũng biên dịch được, nhưng đều cho kết quả sai ở đâu đó. Hãy tìm ra dòng có lỗi, rồi sửa.</p><p>Trang sẽ không nói lỗi thuộc loại nào, giống như khi đi thi. Bạn làm theo thứ tự nào cũng được.</p>',
  after: 'Bạn vừa làm việc mà người thi giỏi nào cũng phải làm: đọc code, nghi ngờ đúng chỗ, và sửa đúng chỗ đó.',
  programs: [
    {
      title: 'Ngày ấm dần',
      statement: `<p>Cho nhiệt độ của n ngày liên tiếp. Đếm xem có bao nhiêu ngày ấm hơn ngày ngay trước nó.</p>
      ${io('Dòng 1: n.<br>Dòng 2: n nhiệt độ.', 'Số ngày ấm hơn ngày hôm trước.', '5\n20 22 21 25 25', '2')}
      <p>Giới hạn: 1 ≤ n ≤ 1.000. Nhiệt độ từ −50 đến 50.</p>`,
      bugs: [{ at: ['for (int i = 0; i < n; i++) {', 'if (t[i + 1] > t[i]) dem++;'], why: 'Ở vòng lặp cuối, i = n - 1 nên code đọc t[n]. Phần tử đó không tồn tại, vì chỉ số cuối là n - 1.' }],
      innocent: {
        'int n;': DOC_N, 'cin >> n;': DOC_N, 'vector<int> t(n);': 'vector có đúng n phần tử, đủ cho n ngày.',
        'for (int i = 0; i < n; i++) cin >> t[i];': 'Vòng này đọc từ t[0] tới t[n - 1], đủ n số và không thừa.',
        'int dem = 0;': 'Biến đếm bắt đầu từ 0 là đúng.', 'cout << dem << "\\n";': 'Dòng này chỉ in kết quả. Kết quả đã sai từ trước đó.'
      },
      problem: {
        subtasks: [{ points: 40, text: 'n ≤ 3', ok: t => t.a.length <= 3 }, { points: 60, text: 'n ≤ 1.000', ok: t => t.a.length <= 1000 }],
        makeTests: tests(() => [D(0, [20, 22, 21]), D(0, [5]), D(0, [1, 1]), D(0, [-3, -2, -1]), D(1, [20, 22, 21, 25, 25]), D(1, [9, 8, 7, 6]), D(1, rand(81, 1000, -50, 50)), D(1, rand(82, 999, 10, 14))], ({ a }) => a.filter((x, i) => i > 0 && x > a[i - 1]).length),
        sample: { stdin: '5\n20 22 21 25 25\n', want: '2' }, starter: amHon, size: t => t.a.length, describe: t => ta(t.a),
        solution: thay(amHon, ['for (int i = 0; i < n; i++) {', 'for (int i = 0; i + 1 < n; i++) {'])
      },
      tips: ['Viết ra các giá trị của i khi n = 3, rồi xem mỗi lần code đọc những phần tử nào.', 'Khi i là chỉ số cuối cùng, t[i + 1] là phần tử nào?', 'Vòng lặp thứ hai phải dừng sớm hơn một bước.'],
      sign: 'Thấy a[i + 1] trong vòng lặp: thử ngay giá trị i cuối cùng.', back: [[bai('day-doi-xung'), 'Dãy đối xứng']]
    },
    {
      title: 'Số lẻ lớn nhất',
      statement: `<p>Cho dãy n số nguyên. In ra số lẻ lớn nhất. Nếu không có số lẻ nào thì in KHONG.</p>
      ${io('Dòng 1: n.<br>Dòng 2: n số nguyên.', 'Số lẻ lớn nhất, hoặc KHONG.', '4\n6 3 9 2', '9')}
      <p>Giới hạn: 1 ≤ n ≤ 1.000. Mỗi số từ −1.000 đến 1.000.</p>`,
      bugs: [{ at: ['if (x % 2 == 1) {'], why: 'Trong C++, số lẻ âm chia 2 dư -1 chứ không phải 1, ví dụ -7 % 2 = -1. Điều kiện này bỏ sót mọi số lẻ âm.' }],
      innocent: {
        'int n;': DOC_N, 'cin >> n;': DOC_N, 'bool co = false;': 'co cho biết đã gặp số lẻ nào chưa. Lúc đầu chưa gặp nên false là đúng.',
        'int best = 0;': 'Đáng nghi, nhưng không sai: số lẻ đầu tiên luôn được gán vào best nhờ điều kiện !co, nên giá trị 0 này không bao giờ được so sánh.',
        'for (int i = 0; i < n; i++) {': 'Vòng lặp chạy đúng n lần.', 'int x;': 'x được đọc ngay dòng sau nên không cần giá trị ban đầu.', 'cin >> x;': 'Mỗi vòng đọc một số, đủ n số.',
        'if (!co || x > best) best = x;': 'Số lẻ đầu tiên luôn được nhận, các số sau phải lớn hơn best. Đúng.', 'co = true;': 'Đã vào tới đây tức là vừa gặp một số lẻ. Đúng.',
        'if (co) cout << best << "\\n";': 'Có số lẻ thì in best. Đúng.', 'else cout << "KHONG\\n";': 'Không gặp số lẻ nào thì in KHONG. Dòng này đúng, nhưng có khi nó chạy trong lúc không nên chạy.'
      },
      problem: {
        subtasks: [{ points: 40, text: 'Không có số âm', ok: t => t.a.every(x => x >= 0) }, { points: 60, text: 'Không ràng buộc thêm', ok: t => t.a.length <= 1000 && t.a.every(x => Math.abs(x) <= 1000) }],
        makeTests: tests(() => [D(0, [6, 3, 9, 2]), D(0, [4, 0]), D(0, [1]), D(0, rand(83, 1000, 0, 1000)), D(1, [-4, -7, -3]), D(1, [-5]), D(1, [-2, -8]), D(1, [-9, 3, -1]), D(1, rand(84, 1000, -1000, -1))], ({ a }) => { const b = a.filter(x => x % 2); return b.length ? Math.max(...b) : 'KHONG'; }),
        sample: { stdin: '4\n6 3 9 2\n', want: '9' }, starter: leLon, size: t => t.a.length, describe: t => ta(t.a),
        solution: thay(leLon, ['x % 2 == 1', 'x % 2 != 0'])
      },
      tips: ['Đề cho số từ −1.000 đến 1.000. Bạn đã thử hết các kiểu số chưa?', 'Thử một dãy toàn số âm.', 'Trong C++, -7 % 2 bằng mấy?'],
      sign: 'Kiểm tra số lẻ bằng x % 2 != 0, không phải x % 2 == 1.', back: [[levelUrl('dem-so-le'), 'màn Đếm số lẻ']]
    },
    {
      title: 'Tên sách dài nhất',
      statement: `<p>Thư viện có n quyển sách, mỗi tên nằm trên một dòng, viết không dấu. In ra tên dài nhất, tính cả dấu cách. Nếu có nhiều tên dài bằng nhau, in tên đứng trước.</p>
      ${io('Dòng 1: n.<br>n dòng tiếp theo, mỗi dòng một tên sách.', 'Tên sách dài nhất.', '3\nTat den\nDat rung phuong Nam\nSo do', 'Dat rung phuong Nam')}
      <p>Giới hạn: 1 ≤ n ≤ 100. Mỗi tên không quá 50 ký tự.</p>`,
      bugs: [{ at: ['cin >> n;', 'getline(cin, s);'], why: 'cin >> n để lại dấu xuống dòng. Lần getline đầu tiên lấy phải một dòng rỗng, nên mọi tên bị lệch một dòng và tên cuối cùng không bao giờ được đọc.' }],
      innocent: {
        'int n;': DOC_N, 'string dai = "";': 'Bắt đầu bằng chuỗi rỗng là đúng: tên nào cũng dài hơn nó.', 'for (int i = 0; i < n; i++) {': 'Vòng lặp chạy đúng n lần. Nhưng cả n lần đó có đọc được tên sách không?',
        'string s;': 's được đọc ngay dòng sau.', 'if (s.size() > dai.size()) dai = s;': 'Dấu > giữ lại tên đứng trước khi bằng nhau. Đúng theo đề.', 'cout << dai << "\\n";': 'Dòng này chỉ in kết quả.'
      },
      problem: {
        subtasks: [{ points: 40, text: 'n = 1', ok: t => t.v.length === 1 }, { points: 60, text: 'n ≤ 100', ok: t => t.v.length <= 100 && t.v.every(s => s.length > 0 && s.length <= 50 && s === s.trim()) }],
        makeTests: tests(() => [S(0, 'Tat den'), S(0, 'De men phieu luu ky'), S(1, 'Tat den', 'So do', 'Dat rung phuong Nam'), S(1, 'So do', 'Lao Hac', 'Tat den'), S(1, 'Dat rung phuong Nam', 'So do'), S(1, ...sach(85, 100))], ({ v }) => v.reduce((b, s) => (s.length > b.length ? s : b))),
        sample: { stdin: '3\nTat den\nDat rung phuong Nam\nSo do\n', want: 'Dat rung phuong Nam' }, starter: tenSach, size: t => t.v.length,
        describe: t => t.v.length <= 3 ? `Các tên ${t.v.map(s => `"${s}"`).join(', ')}` : `${t.v.length} quyển sách`,
        solution: thay(tenSach, ['    cin >> n;\n', '    cin >> n;\n    cin.ignore();\n'])
      },
      tips: ['Ví dụ trong đề chạy đúng. Hãy thử chỉ một quyển sách.', 'Thử đặt tên dài nhất ở dòng cuối cùng.', 'Lần getline đầu tiên đọc được gì? Nhớ lại chỗ cin >> n dừng.'],
      sign: 'getline đứng sau cin >>: phải bỏ dấu xuống dòng còn sót.', back: [[bai('thu-khoa'), 'Thủ khoa của lớp']]
    },
    {
      title: 'Chuỗi trận thắng',
      statement: `<p>Có q đội bóng. Kết quả các trận của mỗi đội là một chuỗi gồm T (thắng), H (hòa), B (thua). Với mỗi đội, in số trận thắng liên tiếp nhiều nhất.</p>
      ${io('Dòng 1: q.<br>q dòng tiếp theo, mỗi dòng là chuỗi kết quả của một đội.', 'q dòng, mỗi dòng là đáp án của một đội.', '2\nTHB\nHTTB', '1\n2')}
      <p>Giới hạn: 1 ≤ q ≤ 100. Mỗi chuỗi có từ 1 đến 1.000 ký tự.</p>`,
      bugs: [{ at: ['int dem = 0, best = 0;', 'while (q--) {'], why: 'dem và best chỉ được đặt về 0 một lần, trước vòng lặp. Sang đội mới, chúng vẫn giữ số của đội trước.' }],
      innocent: {
        'int q;': 'Khai báo và đọc q như vậy là đúng.', 'cin >> q;': 'Khai báo và đọc q như vậy là đúng.', 'string s;': 's là chuỗi mới cho mỗi đội. Đúng.', 'cin >> s;': 'Chuỗi kết quả không có dấu cách nên cin >> đọc được trọn vẹn.',
        'for (char c : s) {': 'Vòng này đi qua từng trận của một đội. Đúng.', "if (c == 'T') dem++;": 'Thắng thì chuỗi dài thêm một trận. Đúng.', 'else dem = 0;': 'Hòa hoặc thua thì chuỗi bị đứt. Đúng.',
        'best = max(best, dem);': 'Cập nhật kỷ lục sau mỗi trận, kể cả trận cuối. Đúng.', 'cout << best << "\\n";': 'Mỗi đội in một dòng. Đúng.'
      },
      problem: {
        subtasks: [{ points: 40, text: 'q = 1', ok: t => t.v.length === 1 }, { points: 60, text: 'q ≤ 100', ok: t => t.v.length <= 100 && t.v.every(s => /^[THB]{1,1000}$/.test(s)) }],
        makeTests: tests(() => [S(0, 'HTTB'), S(0, 'B'), S(0, 'TTT'), S(0, tran(86, 1000)), S(1, 'TTTB', 'HT'), S(1, 'BT', 'TTB'), S(1, 'H', 'T', 'B'), S(1, ...Array.from({ length: 100 }, (_, i) => tran(300 + i, 1 + (i * 37) % 1000)))], ({ v }) => v.map(thang).join('\n')),
        sample: { stdin: '2\nTHB\nHTTB\n', want: '1\n2' }, starter: doiBong, size: t => t.v.length,
        describe: t => t.v.length <= 3 && t.v.every(s => s.length <= 10) ? `Các chuỗi ${t.v.join(', ')}` : t.v.length === 1 ? `Một đội, ${fmt(t.v[0].length)} trận` : `${t.v.length} đội`,
        solution: thay(doiBong, ['    int dem = 0, best = 0;\n', ''], ['while (q--) {\n', 'while (q--) {\n        int dem = 0, best = 0;\n'])
      },
      tips: ['Một đội thì đúng. Còn nhiều đội?', 'Cho đội thứ nhất thắng nhiều, đội thứ hai thắng ít.', 'Khi bắt đầu xét đội thứ hai, dem và best đang bằng mấy?'],
      sign: 'Nhiều bộ dữ liệu: mọi biến của một bộ phải khai báo bên trong vòng lặp của bộ đó.', back: [[bai('chenh-lech'), 'Chênh lệch nhiệt độ']]
    },
    {
      title: 'Giá trung bình',
      statement: `<p>Một cửa hàng nhập cùng một mặt hàng n lần. Mỗi lần nhập a cái, giá mỗi cái là b đồng. Tính giá trung bình của một cái, tức là tổng tiền chia cho tổng số cái.</p>
      ${io('Dòng 1: n.<br>n dòng tiếp theo, mỗi dòng gồm a và b.', 'Giá trung bình, viết đúng hai chữ số sau dấu chấm.', '2\n1 10\n3 14', '13.00')}
      <p>Giới hạn: 1 ≤ n ≤ 1.000, 1 ≤ a, b ≤ 1.000.000. Không có test nào nằm đúng giữa hai cách làm tròn.</p>`,
      bugs: [
        { at: ['tien += a * b;'], why: 'a và b là int nên a * b được tính bằng int. Tích có thể tới 1.000 tỷ, vượt xa sức chứa của int, dù tien là long long.' },
        { at: ['double tb = tien / soLuong;'], why: 'tien và soLuong đều là số nguyên nên phép chia bỏ mất phần lẻ, trước khi cất vào double.' }],
      innocent: {
        'int n;': DOC_N, 'cin >> n;': DOC_N, 'int soLuong = 0;': 'Tổng số cái không quá 1.000 × 1.000.000 = 1 tỷ, int vẫn chứa được.', 'long long tien = 0;': 'Tổng tiền rất lớn, và long long chứa được. Đúng.',
        'for (int i = 0; i < n; i++) {': 'Vòng lặp chạy đúng n lần.', 'int a, b;': 'a và b không quá 1.000.000 nên int chứa được. Vấn đề nằm ở chỗ dùng chúng.', 'cin >> a >> b;': 'Đọc đúng thứ tự trong đề.',
        'soLuong += a;': 'Cộng dồn số cái. Đúng.', 'cout << fixed << setprecision(2) << tb << "\\n";': 'Luôn in hai chữ số sau dấu chấm. Đúng theo đề.'
      },
      problem: {
        subtasks: [{ points: 40, text: 'Mỗi tích a × b dưới 2 tỷ, giá trung bình là số nguyên', ok: t => okMua(t) && vuaInt(t) && chiaHet(t) }, { points: 30, text: 'Mỗi tích a × b dưới 2 tỷ', ok: t => okMua(t) && vuaInt(t) }, { points: 30, text: 'Không ràng buộc thêm', ok: okMua }],
        makeTests: tests(() => [M(0, [1, 10], [3, 14]), M(0, [5, 7]), M(0, [1000, 1000000], [1000, 1000000], [1000, 1000000]), M(1, [1, 10], [2, 11]), M(1, [2, 3], [1, 5]), M(1, ...mua(87, 1000, 40000)), M(2, [1000000, 1000000]), M(2, [100000, 90000], [50000, 1]), M(2, ...mua(88, 1000, 1000000))], gia),
        sample: { stdin: '2\n1 10\n3 14\n', want: '13.00' }, starter: giaTB, size: t => t.v.length,
        describe: t => t.v.length <= 3 ? `Các lần nhập ${t.v.map(([a, b]) => `${fmt(a)} cái giá ${fmt(b)}`).join('; ')}` : `${fmt(t.v.length)} lần nhập`,
        solution: thay(giaTB, ['tien += a * b;', 'tien += (long long)a * b;'], ['tien / soLuong', '(double)tien / soLuong'])
      },
      tips: ['Có hai lỗi không liên quan tới nhau. Thử một input có đáp án lẻ, rồi một input có số rất lớn.', 'Ở mỗi phép tính, hỏi: hai bên là kiểu gì, vậy kết quả là kiểu gì?', 'Xem lại phép nhân a * b và phép chia tien / soLuong.'],
      sign: 'Kiểu của kết quả do hai số tham gia phép tính quyết định, không phải do biến nhận kết quả.', back: [[bai('tong-tien'), 'Tổng tiền đơn hàng'], [bai('diem-trung-binh'), 'Điểm trung bình']]
    }
  ]
};
