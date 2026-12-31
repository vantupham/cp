// Bốn bài luyện C++ tối thiểu: if, while, chỉ số vector, vòng lặp lồng nhau.
import { fmt } from '../../dom.js';
import { rand } from '../random.js';
import { khung, mau, tests, io } from '../practice.js';

const docDay = '    int n;\n    cin >> n;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n';
const day = a => `${a.length}\n${a.join(' ')}\n`;
const ta = a => a.length <= 10 ? `Dãy ${a.join(', ')}` : `Dãy ${fmt(a.length)} số`;

const nhuan = ({ y }) => (y % 400 === 0 || (y % 4 === 0 && y % 100 !== 0) ? 'YES' : 'NO');
const Y = (sub, y) => ({ sub, y, doc: `${y}\n` });
const khungNam = khung('    int y;\n    cin >> y;\n');

const chuSo = ({ x }) => [...x].reduce((s, c) => s + Number(c), 0);
const X = (sub, x) => ({ sub, x, doc: x + '\n' }); // x là chuỗi, vì tới 10^18
const khungTuDoc = khung();

const doiXung = ({ a }) => (a.every((x, i) => x === a[a.length - 1 - i]) ? 'YES' : 'NO');
const A = (sub, a) => ({ sub, a, doc: day(a) });
const guong = (seed, n) => { const h = rand(seed, Math.ceil(n / 2), 1, 1000); return [...h, ...h.slice(0, Math.floor(n / 2)).reverse()]; };
const suaGiua = a => a.map((x, i) => (i === (a.length >> 1) - 3 ? x % 1000 + 1 : x));
const khungDay = khung(docDay);

const demCap = ({ a, s }) => { let r = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] + a[j] === s) r++; return r; };
const P = (sub, s, a) => ({ sub, s, a, doc: `${a.length} ${s}\n${a.join(' ')}\n` });
const khungCap = khung('    int n, S;\n    cin >> n >> S;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n');

export const practices = {
  'nam-nhuan': {
    id: 'nam-nhuan', title: 'Năm nhuận', reference: 'python',
    statement: `<p>Năm nhuận là năm chia hết cho 4 nhưng không chia hết cho 100. Riêng năm chia hết cho 400 thì vẫn nhuận. Cho năm y, hỏi đó có phải năm nhuận không?</p>
    ${io('Một số nguyên y.', 'In YES nếu là năm nhuận, NO nếu không phải.', '2024', 'YES')}
    <p>Giới hạn: 1 ≤ y ≤ 9.999. Thời gian: 3 giây.</p>`,
    predict: { q: 'Năm 1900 và năm 2000, năm nào nhuận?', options: [
      ['Cả hai', false, 'Cả hai đều chia hết cho 4, nhưng cũng chia hết cho 100. Đọc tiếp phần còn lại của quy tắc.'],
      ['Chỉ năm 2000', true, 'Cả hai đều chia hết cho 100, nhưng chỉ 2000 chia hết cho 400. Hai năm này là hai test phải tự thử.'],
      ['Không năm nào', false, 'Năm chia hết cho 100 thường không nhuận, nhưng có một ngoại lệ ở cuối quy tắc.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'y không chia hết cho 100', ok: t => t.y % 100 !== 0 }, { points: 30, text: 'y không chia hết cho 400', ok: t => t.y % 400 !== 0 }, { points: 30, text: 'Không ràng buộc thêm', ok: t => t.y >= 1 && t.y <= 9999 }],
      makeTests: tests(() => [Y(0, 2024), Y(0, 2023), Y(0, 1), Y(0, 9996), Y(1, 1900), Y(1, 100), Y(1, 2100), Y(1, 2028), Y(2, 2000), Y(2, 400), Y(2, 8000), Y(2, 9900)], nhuan),
      sample: { stdin: '2024\n', want: 'YES' }, starter: khungNam,
      solution: mau(khungNam, '    if (y % 400 == 0 || (y % 4 == 0 && y % 100 != 0)) cout << "YES\\n";\n    else cout << "NO\\n";'),
      describe: t => `Năm ${t.y}`
    },
    tips: ['Viết ba điều kiện ra giấy: chia hết cho 4, cho 100, cho 400.', 'Nhuận khi: chia hết cho 400, hoặc (chia hết cho 4 và không chia hết cho 100).', 'Trong C++: "và" là &&, "hoặc" là ||. Đặt ngoặc quanh phần "và".'],
    after: 'Với bài nhiều điều kiện, mỗi ngoại lệ trong đề là một test phải tự thử.'
  },
  'tong-chu-so': {
    id: 'tong-chu-so', title: 'Tổng các chữ số', reference: 'python',
    statement: `<p>Cho số nguyên x. Hãy tính tổng các chữ số của x.</p>
    ${io('Một số nguyên x.', 'Tổng các chữ số của x.', '2026', '10')}
    <p>Giới hạn: 0 ≤ x ≤ 10<sup>18</sup>. Thời gian: 3 giây.</p>`,
    predict: { q: 'x có thể tới 10¹⁸. Nếu đọc x vào một biến int thì sao?', options: [
      ['Vẫn đúng, vì chỉ cần từng chữ số', false, 'Phải đọc được đúng x rồi mới tách được chữ số. Số trong biến đã sai thì chữ số cũng sai.'],
      ['Chương trình báo lỗi và dừng', false, 'C++ không báo gì. Đây là chỗ khác Python, nơi số nguyên lớn bao nhiêu cũng được.'],
      ['Ra kết quả sai mà không báo gì', true, 'int chỉ chứa tới khoảng 2,1 tỷ. cin gặp số lớn hơn sẽ cất vào một số khác. Ở đây cần long long.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'x ≤ 1 tỷ', ok: t => BigInt(t.x) <= 10n ** 9n }, { points: 60, text: 'x ≤ 10¹⁸', ok: t => BigInt(t.x) <= 10n ** 18n }],
      makeTests: tests(() => [X(0, '2026'), X(0, '0'), X(0, '7'), X(0, '999999999'), X(0, '1000000000'), X(1, '3000000000'), X(1, '999999999999999999'), X(1, '1000000000000000000'), X(1, '123456789012345678')], chuSo),
      sample: { stdin: '2026\n', want: '10' }, starter: khungTuDoc, selfRead: true,
      solution: mau(khungTuDoc, '    long long x;\n    cin >> x;\n    int tong = 0;\n    while (x > 0) {\n        tong += x % 10;   // chữ số cuối\n        x /= 10;          // bỏ chữ số cuối\n    }\n    cout << tong << "\\n";'),
      describe: t => `x = ${fmt(t.x)}`
    },
    tips: ['Khai báo biến trước rồi mới đọc: long long x; cin >> x;', 'x % 10 là chữ số cuối, x / 10 bỏ chữ số cuối.', 'Lặp khi x > 0: cộng x % 10 vào tổng, rồi gán x = x / 10.'],
    after: 'Cặp x % 10 và x / 10 dùng được cho mọi bài về chữ số: đếm, đảo ngược, kiểm tra đối xứng.'
  },
  'day-doi-xung': {
    id: 'day-doi-xung', title: 'Dãy đối xứng', reference: 'python',
    statement: `<p>Một dãy là đối xứng nếu đọc từ trái sang phải và từ phải sang trái đều giống nhau. Cho một dãy số, hỏi dãy có đối xứng không?</p>
    ${io('Dòng 1: n.<br>Dòng 2: n số nguyên của dãy.', 'In YES nếu dãy đối xứng, NO nếu không.', '5\n1 7 3 7 1', 'YES')}
    <p>Giới hạn: 1 ≤ n ≤ 1.000. Mỗi số từ 1 đến 1.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'Trong C++, phần tử đối xứng với a[i] là phần tử nào?', options: [
      ['a[-1 - i]', false, 'Cách này chỉ đúng trong Python. C++ không có chỉ số âm, đây là truy cập ngoài mảng.'],
      ['a[n - i]', false, 'Thử i = 0: ra a[n]. Dãy có n phần tử thì chỉ số cuối là n − 1.'],
      ['a[n - 1 - i]', true, 'i = 0 cho a[n − 1], đúng là phần tử cuối. Thử một giá trị cụ thể là cách nhanh nhất để kiểm tra chỉ số.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'n ≤ 3', ok: t => t.a.length <= 3 }, { points: 60, text: 'n ≤ 1.000', ok: t => t.a.length <= 1000 }],
      makeTests: tests(() => [A(0, [4, 9, 4]), A(0, [5]), A(0, [2, 2]), A(0, [2, 3]), A(0, [1, 1, 2]),
        A(1, [1, 2, 3, 1]), A(1, [1, 7, 3, 7, 1]), A(1, [1, 2, 2, 3, 1]), A(1, guong(31, 1000)), A(1, guong(32, 999)), A(1, suaGiua(guong(33, 1000)))], doiXung),
      sample: { stdin: '5\n1 7 3 7 1\n', want: 'YES' }, starter: khungDay, size: t => t.a.length,
      solution: mau(khungDay, '    bool ok = true;\n    for (int i = 0; i < n; i++)\n        if (a[i] != a[n - 1 - i]) ok = false;   // chỉ cần một cặp lệch\n    cout << (ok ? "YES" : "NO") << "\\n";'),
      describe: t => ta(t.a)
    },
    tips: ['Giả sử dãy đối xứng: bool ok = true. Tìm một cặp chứng minh điều ngược lại.', 'So a[i] với a[n - 1 - i].', 'Gặp một cặp khác nhau thì đặt ok = false. Đừng đặt lại thành true ở những cặp sau.'],
    after: 'Kiểm tra "mọi cặp đều đúng": bắt đầu bằng true, gặp một cặp sai thì thành false và không bao giờ đổi lại.'
  },
  'cap-tong-s': {
    id: 'cap-tong-s', title: 'Đếm cặp có tổng S', reference: 'python',
    statement: `<p>Cho dãy gồm n số nguyên và một số S. Hãy đếm số cặp vị trí i &lt; j mà hai số ở đó có tổng bằng S.</p>
    ${io('Dòng 1: n và S.<br>Dòng 2: n số nguyên của dãy.', 'Số cặp có tổng bằng S.', '4 5\n1 4 2 3', '2')}
    <p>Giới hạn: 1 ≤ n ≤ 2.000. Mỗi số và S có giá trị tuyệt đối không quá 1.000.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'Dãy 3 3 3 và S = 6. Có bao nhiêu cặp?', options: [
      ['3', true, 'Các cặp vị trí là (1, 2), (1, 3), (2, 3). Hai số bằng nhau ở hai vị trí khác nhau vẫn là một cặp.'],
      ['6', false, 'Bạn đang đếm cả (1, 2) lẫn (2, 1). Đề chỉ tính i < j.'],
      ['9', false, 'Bạn đang ghép cả một số với chính nó. Đề yêu cầu i < j, nên hai vị trí phải khác nhau.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'Không có số nào bằng đúng một nửa S', ok: t => t.a.every(x => 2 * x !== t.s) }, { points: 60, text: 'Không ràng buộc thêm', ok: t => t.a.length <= 2000 }],
      makeTests: tests(() => [P(0, 5, [1, 4, 2, 3]), P(0, 7, [1]), P(0, -1, [-3, 2, 5, 2]), P(0, 101, rand(41, 2000, 1, 100)), P(0, 1000001, rand(42, 2000, 1, 1000000)),
        P(1, 6, [3, 3, 3]), P(1, 4, [2]), P(1, 0, [0, 5, -5, 0]), P(1, 100, rand(43, 2000, 1, 100)), P(1, 2, Array(2000).fill(1))], demCap),
      sample: { stdin: '4 5\n1 4 2 3\n', want: '2' }, starter: khungCap, size: t => t.a.length,
      solution: mau(khungCap, '    int dem = 0;\n    for (int i = 0; i < n; i++)\n        for (int j = i + 1; j < n; j++)   // bắt đầu sau i\n            if (a[i] + a[j] == S) dem++;\n    cout << dem << "\\n";'),
      describe: t => `${ta(t.a)} với S = ${fmt(t.s)}`
    },
    tips: ['Cần hai vòng lặp lồng nhau: i chọn số thứ nhất, j chọn số thứ hai.', 'Để không đếm trùng, cho j luôn lớn hơn i.', 'Vòng trong là for (int j = i + 1; j < n; j++).'],
    after: 'Với n = 2.000, hai vòng lặp chỉ xét khoảng 2 triệu cặp nên chạy tức thì. Với n = 200.000 thì có khoảng 20 tỷ cặp. Chặng 1 sẽ dạy cách ước lượng điều đó.'
  }
};
