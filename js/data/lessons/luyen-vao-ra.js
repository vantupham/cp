// Bốn bài luyện vào/ra. Học sinh tự viết phần đọc input ở cả bốn bài.
import { fmt } from '../../dom.js';
import { rand } from '../random.js';
import { khung, mau, tests, io } from '../practice.js';

const starter = khung(), range = a => Math.max(...a) - Math.min(...a), sum = a => a.reduce((s, x) => s + x, 0);

// 1. Nhiều bộ dữ liệu
const D = (sub, ...v) => ({ sub, v, doc: `${v.length}\n${v.map(a => `${a.length}\n${a.join(' ')}\n`).join('')}` });
const nhieuBo = (seed, t, n) => Array.from({ length: t }, (_, i) => rand(seed + i, 1 + (i * 7) % n, i % 3 ? 10 : -20, i % 3 ? 25 : 40));
const okBo = t => t.v.length <= 100 && t.v.every(a => a.length >= 1 && a.length <= 1000 && a.every(x => x >= -50 && x <= 50));

// 2. Đọc đến hết. lines là các dòng của input.
const H = (sub, ...lines) => ({ sub, a: lines.flat(), lines, doc: lines.map(l => l.join(' ') + '\n').join('') });
const chia = (a, k) => Array.from({ length: Math.ceil(a.length / k) }, (_, i) => a.slice(i * k, i * k + k));

// 3. Hai chữ số thập phân. Không có test nằm đúng giữa hai cách làm tròn.
const B = (sub, a) => ({ sub, a, doc: `${a.length}\n${a.join(' ')}\n` });
const trungBinh = ({ a }) => { const n = a.length, r = Math.floor((sum(a) * 200 + n) / (2 * n)); return `${Math.floor(r / 100)}.${String(r % 100).padStart(2, '0')}`; };
const okDiem = t => t.a.length <= 1000 && t.a.every(x => x >= 0 && x <= 10) && (sum(t.a) * 200) % (2 * t.a.length) !== t.a.length;
const tron = (seed, n) => { const a = rand(seed, n, 1, 9); for (let i = 0; sum(a) % n; i++) if (a[i] > 0) a[i]--; return a; };

// 4. Lệnh có độ dài khác nhau
const Q = (sub, ...q) => ({ sub, q, doc: `${q.length}\n${q.join('\n')}\n` });
const soDu = ({ q }) => { let s = 0; const ra = []; for (const l of q) { const [ten, x] = l.split(' '); if (ten === 'THU') s += +x; else if (ten === 'CHI') s -= +x; else ra.push(s); } return ra.join('\n'); };
const lenh = (seed, n, hoi) => { const k = rand(seed, n, 0, hoi ? 2 : 1), x = rand(seed + 1, n, 1, 1e6); return k.map((c, i) => (c === 2 ? 'HOI' : `${c ? 'CHI' : 'THU'} ${x[i]}`)); };
const okQuy = t => t.q.length <= 1000 && t.q.includes('HOI') && t.q.every(l => l === 'HOI' || (/^(THU|CHI) \d+$/.test(l) && +l.slice(4) >= 1 && +l.slice(4) <= 1e6));

export const practices = {
  'chenh-lech': {
    id: 'chenh-lech', title: 'Chênh lệch nhiệt độ', reference: 'python',
    statement: `<p>Có T thành phố. Mỗi thành phố có nhiệt độ của một số ngày. Với mỗi thành phố, hãy in chênh lệch giữa ngày nóng nhất và ngày lạnh nhất.</p>
    ${io('Dòng 1: T.<br>Mỗi thành phố gồm hai dòng: số ngày n, rồi n nhiệt độ.', 'T dòng, mỗi dòng là đáp án của một thành phố.', '2\n3\n30 25 33\n2\n20 21', '8\n1')}
    <p>Giới hạn: 1 ≤ T ≤ 100, 1 ≤ n ≤ 1.000. Nhiệt độ là số nguyên từ −50 đến 50. Thời gian: 3 giây.</p>`,
    predict: { q: 'Biến giữ ngày nóng nhất được khai báo một lần, ở trước vòng lặp qua các thành phố. Chuyện gì xảy ra?', options: [
      ['Vẫn đúng, vì max tự cập nhật', false, 'max chỉ cập nhật khi gặp số lớn hơn. Thành phố sau lạnh hơn thì giá trị cũ vẫn nằm đó.'],
      ['Thành phố sau có thể dùng nhầm số của thành phố trước', true, 'Kỷ lục cũ còn nguyên khi sang thành phố mới. Mỗi bộ dữ liệu phải bắt đầu lại từ đầu.'],
      ['Code không biên dịch được', false, 'C++ cho phép làm vậy và không báo gì. Vì thế lỗi này rất khó thấy.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'T = 1', ok: t => okBo(t) && t.v.length === 1 }, { points: 60, text: 'T ≤ 100', ok: okBo }],
      makeTests: tests(() => [D(0, [30, 25, 33]), D(0, [-5, -9]), D(0, [18]), D(0, rand(61, 1000, -50, 50)), D(1, [30, 25, 33], [20, 21]), D(1, [-7], [4], [-50, 50], [0]), D(1, ...nhieuBo(62, 100, 40)), D(1, ...nhieuBo(200, 100, 1000))], t => t.v.map(range).join('\n')),
      sample: { stdin: '2\n3\n30 25 33\n2\n20 21\n', want: '8\n1' }, starter, selfRead: true,
      solution: mau(starter, '    int t;\n    cin >> t;\n    while (t--) {\n        int n;\n        cin >> n;\n        int nong = -100, lanh = 100;   // đặt lại cho mỗi thành phố\n        for (int i = 0; i < n; i++) {\n            int x;\n            cin >> x;\n            nong = max(nong, x);\n            lanh = min(lanh, x);\n        }\n        cout << nong - lanh << "\\n";\n    }'),
      describe: t => t.v.length <= 4 ? `${t.v.length} thành phố, nhiệt độ ${t.v.map(a => (a.length <= 6 ? a.join(', ') : `${fmt(a.length)} ngày`)).join(' | ')}` : `${t.v.length} thành phố`
    },
    tips: ['Đọc T trước, rồi viết vòng lặp chạy T lần. Mỗi lần xử lý trọn một thành phố.', 'Khai báo nong và lanh bên trong vòng lặp đó, để mỗi thành phố bắt đầu lại.', 'Bắt đầu với nong = -100 và lanh = 100. In mỗi đáp án kèm "\\n".'],
    after: 'Đề có nhiều bộ dữ liệu: khai báo mọi biến bên trong vòng lặp của bộ đó, thì không bao giờ quên đặt lại.'
  },
  'doc-den-het': {
    id: 'doc-den-het', title: 'Đọc đến hết', reference: 'python',
    statement: `<p>Input là một dãy số nguyên, nhưng không cho biết trước có bao nhiêu số. Hãy đếm xem có bao nhiêu số và tính tổng của chúng.</p>
    ${io('Các số nguyên, nằm trên một hoặc nhiều dòng.', 'Số lượng và tổng, cách nhau một dấu cách.', '4 7\n-1 2 3', '5 15')}
    <p>Giới hạn: có từ 1 đến 100.000 số, mỗi số từ −1.000 đến 1.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'Input là "5 7" rồi xuống dòng. Code: while (!cin.eof()) { cin >> x; dem++; } Hết vòng lặp, dem bằng mấy?', options: [
      ['2', false, 'Sau khi đọc số 7 vẫn còn dấu xuống dòng, nên eof() chưa đúng và vòng lặp chạy thêm một lần.'],
      ['3', true, 'Còn dấu xuống dòng nên code tưởng vẫn còn số. Lần đọc thứ ba hỏng, nhưng dem vẫn tăng. Hãy dùng while (cin >> x).'],
      ['Lặp mãi không dừng', false, 'Lần đọc thứ ba gặp hết input, khi đó eof() thành đúng và vòng lặp dừng. Nhưng đã muộn một lần.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'Mọi số nằm trên một dòng', ok: t => t.lines.length === 1 && t.a.length <= 1e5 }, { points: 60, text: 'Các số nằm trên nhiều dòng', ok: t => t.a.length <= 1e5 && t.a.every(x => Math.abs(x) <= 1000) }],
      makeTests: tests(() => [H(0, [5, 7]), H(0, [-3]), H(0, [0, 0, 0]), H(0, rand(63, 1000, -1000, 1000)), H(1, [4, 7], [-1, 2, 3]), H(1, [1], [2], [3]), H(1, ...chia(rand(64, 5000, -1000, 1000), 7)), H(1, ...chia(rand(65, 1e5, -1000, 1000), 100))], t => `${t.a.length} ${sum(t.a)}`),
      sample: { stdin: '4 7\n-1 2 3\n', want: '5 15' }, starter, selfRead: true, size: t => t.a.length,
      solution: mau(starter, '    int x, dem = 0, tong = 0;\n    while (cin >> x) {   // dừng khi không đọc được số nào nữa\n        dem++;\n        tong += x;\n    }\n    cout << dem << " " << tong << "\\n";'),
      describe: t => t.a.length <= 8 ? `Input ${t.lines.map(l => l.join(' ')).join(' ⏎ ')}` : `Input có ${fmt(t.a.length)} số`
    },
    tips: ['cin >> x vừa đọc, vừa cho biết đọc có thành công không.', 'Đặt chính lệnh đọc vào điều kiện: while (cin >> x) { ... }', 'Trong vòng lặp chỉ cần dem++ và tong += x.'],
    after: 'Khi tự chạy trên máy, chương trình sẽ đứng chờ bạn gõ thêm số. Bấm Ctrl+Z rồi Enter trên Windows, hoặc Ctrl+D trên Linux và macOS, để báo hết input.'
  },
  'diem-trung-binh': {
    id: 'diem-trung-binh', title: 'Điểm trung bình', reference: 'python',
    statement: `<p>Cho điểm của n bài kiểm tra. Hãy in điểm trung bình, làm tròn và viết đúng hai chữ số sau dấu chấm.</p>
    ${io('Dòng 1: n.<br>Dòng 2: n điểm số.', 'Điểm trung bình, luôn có đúng hai chữ số sau dấu chấm.', '3\n8 9 9', '8.67')}
    <p>Giới hạn: 1 ≤ n ≤ 1.000. Điểm là số nguyên từ 0 đến 10. Không có test nào nằm đúng giữa hai cách làm tròn. Thời gian: 3 giây.</p>`,
    predict: { q: 'tong và n là int, tong = 17, n = 2. Sau lệnh double tb = tong / n; thì tb bằng mấy?', options: [
      ['8.5', false, 'Python thì đúng. Trong C++, hai số int chia nhau ra int, trước khi cất vào double.'],
      ['8', true, 'Phép chia đã bỏ phần lẻ rồi mới cất vào double. Phải đổi sang double trước khi chia: (double)tong / n.'],
      ['9', false, 'Phép chia hai số int bỏ hẳn phần lẻ, không làm tròn.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'Tổng điểm chia hết cho n', ok: t => okDiem(t) && sum(t.a) % t.a.length === 0 }, { points: 60, text: 'Không ràng buộc thêm', ok: okDiem }],
      makeTests: tests(() => [B(0, [7, 8, 9]), B(0, [10]), B(0, [0, 0]), B(0, tron(66, 1000)), B(1, [8, 9, 9]), B(1, [8, 9]), B(1, [0, 0, 1]), B(1, [10, 10, 10, 10, 10, 10, 9]), B(1, rand(67, 997, 0, 10)), B(1, rand(68, 999, 0, 10))], trungBinh),
      sample: { stdin: '3\n8 9 9\n', want: '8.67' }, starter, selfRead: true, size: t => t.a.length,
      solution: mau(starter, '    int n;\n    cin >> n;\n    int tong = 0;\n    for (int i = 0; i < n; i++) {\n        int x;\n        cin >> x;\n        tong += x;\n    }\n    double tb = (double)tong / n;   // đổi sang double trước khi chia\n    cout << fixed << setprecision(2) << tb << "\\n";'),
      describe: t => t.a.length <= 8 ? `Điểm ${t.a.join(', ')}` : `${fmt(t.a.length)} bài kiểm tra`
    },
    tips: ['Tính tổng bằng int, rồi đổi sang double trước khi chia: (double)tong / n.', 'Muốn luôn có hai chữ số sau dấu chấm: cout << fixed << setprecision(2) << tb;', 'Thiếu fixed thì setprecision(2) chỉ giữ hai chữ số tính cả phần nguyên, nên 8.67 in ra 8.7.'],
    after: 'fixed << setprecision(k) dùng cho mọi đề yêu cầu k chữ số thập phân. Chỉ cần viết một lần, các số thực in sau đó đều theo.'
  },
  'so-quy': {
    id: 'so-quy', title: 'Sổ quỹ lớp', reference: 'python',
    statement: `<p>Quỹ lớp ban đầu có 0 đồng. Có q lệnh: <code>THU x</code> thêm x đồng, <code>CHI x</code> bớt x đồng, <code>HOI</code> hỏi quỹ đang có bao nhiêu. Số tiền có thể âm khi lớp còn nợ.</p>
    ${io('Dòng 1: q.<br>q dòng tiếp theo, mỗi dòng một lệnh.', 'Với mỗi lệnh HOI, in số tiền trên một dòng.', '5\nTHU 50\nHOI\nCHI 20\nTHU 5\nHOI', '50\n35')}
    <p>Giới hạn: 1 ≤ q ≤ 1.000, 1 ≤ x ≤ 1.000.000. Có ít nhất một lệnh HOI. Thời gian: 3 giây.</p>`,
    predict: { q: 'Mỗi vòng lặp bạn viết cin >> lenh >> x; với x là int. Gặp HOI rồi tới THU 5 thì sao?', options: [
      ['cin gặp chữ THU khi cần một số nên hỏng, các lệnh sau không đọc được nữa', true, 'HOI không có số đi kèm, nên cin đi tiếp và gặp chữ THU. Sau một lần hỏng, mọi lệnh cin >> phía sau đều không đọc gì.'],
      ['x tự bằng 0, rồi đọc tiếp bình thường', false, 'x đúng là thành 0, nhưng cin đã ở trạng thái hỏng. Mọi lệnh cin >> phía sau đều không đọc gì.'],
      ['cin dừng ở cuối dòng HOI', false, 'cin >> coi dấu xuống dòng cũng là khoảng trắng và bỏ qua nó, nên đọc sang dòng sau.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'Chỉ có một lệnh HOI, nằm ở cuối', ok: t => okQuy(t) && t.q.indexOf('HOI') === t.q.length - 1 }, { points: 60, text: 'Không ràng buộc thêm', ok: okQuy }],
      makeTests: tests(() => [Q(0, 'THU 50', 'CHI 20', 'HOI'), Q(0, 'HOI'), Q(0, 'CHI 30', 'HOI'), Q(0, ...lenh(71, 999, false), 'HOI'), Q(1, 'THU 50', 'HOI', 'CHI 20', 'THU 5', 'HOI'), Q(1, 'HOI', 'HOI', 'THU 7'), Q(1, ...lenh(73, 200, true)), Q(1, ...lenh(75, 1000, true))], soDu),
      sample: { stdin: '5\nTHU 50\nHOI\nCHI 20\nTHU 5\nHOI\n', want: '50\n35' }, starter, selfRead: true, size: t => t.q.length,
      solution: mau(starter, '    int q;\n    cin >> q;\n    int quy = 0;\n    while (q--) {\n        string lenh;\n        cin >> lenh;\n        if (lenh == "HOI") cout << quy << "\\n";\n        else {\n            int x;\n            cin >> x;          // chỉ THU và CHI mới có số\n            if (lenh == "THU") quy += x;\n            else quy -= x;\n        }\n    }'),
      describe: t => t.q.length <= 6 ? `Các lệnh ${t.q.join(', ')}` : `${fmt(t.q.length)} lệnh`
    },
    tips: ['Đọc tên lệnh trước: string lenh; cin >> lenh;', 'Chỉ đọc x khi lệnh là THU hoặc CHI.', 'So sánh chuỗi bằng ==, và chuỗi nằm trong dấu nháy kép: if (lenh == "HOI").'],
    after: 'Đọc phần đầu, xem đó là gì, rồi mới quyết định đọc gì tiếp. Mọi đề dạng "có q truy vấn" đều đọc theo cách này.'
  }
};
