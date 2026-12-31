// Bốn bài luyện độ phức tạp. Input chỉ có vài số, để thời gian nằm ở tính toán chứ không ở việc đọc.
// Đã đo: cách chậm cần ít nhất 15 giây ở subtask mà nó phải trượt, lời giải mẫu dưới 0,3 giây.
import { fmt } from '../../dom.js';
import { rand } from '../random.js';
import { khung, mau, tests, io } from '../practice.js';

// 1. Số nhỏ nhất có nhiều ước nhất trong 1..n luôn nằm trong bảng này. kiem-tra.mjs so lại bằng cách đếm hết.
const KY_LUC = [1, 2, 4, 6, 12, 24, 36, 48, 60, 120, 180, 240, 360, 720, 840, 1260, 1680, 2520, 5040, 7560, 10080, 15120, 20160, 25200, 27720, 45360, 50400, 55440, 83160, 110880, 166320, 221760, 277200, 332640, 498960, 554400, 665280, 720720, 1081080, 1441440, 2162160, 2882880, 3603600, 4324320, 6486480, 7207200, 8648640, 10810800];
const N = (sub, n) => ({ sub, n, doc: n + '\n' }), toi = m => t => t.n >= 1 && t.n <= m;
const khungN = khung('    int n;\n    cin >> n;\n');

// 2. Số nguyên tố
const laNT = x => { if (x < 2) return false; for (let i = 2; i * i <= x; i++) if (x % i === 0) return false; return true; };
const P = (sub, a) => ({ sub, a, doc: `${a.length}\n${a.join('\n')}\n` });
const ntLon = k => { const r = []; for (let x = 999999937; r.length < k; x -= 2) if (laNT(x)) r.push(x); return r; };
const khungT = khung('    int t;\n    cin >> t;\n    int dem = 0;\n    while (t--) {\n        int x;\n        cin >> x;\n        // Nếu x là số nguyên tố thì tăng dem\n\n    }\n    cout << dem << "\\n";\n').replace('    // Viết phần của bạn ở đây\n\n\n', '');
const VIET_T = '        // Nếu x là số nguyên tố thì tăng dem\n\n';

// 3. Hàng đợi
const cuoiHang = ({ n }) => { let p = 1; while (p * 2 <= n) p *= 2; return p === n ? n : 2 * (n - p); };

// 4. Ghế
const G = (sub, m, a, c) => ({ sub, m, a, c, doc: `${m} ${a} ${c}\n` });
const soGhe = ({ m, a, c }) => { const da = new Uint8Array(m); let x = 0, k = 0; while (!da[x]) { da[x] = 1; k++; x = (a * x + c) % m; } return k; };
const okG = max => t => t.m >= 1 && t.m <= max && t.a >= 1 && t.a <= 1000 && t.c >= 0 && t.c <= 1000;
const khungG = khung('    int m, a, c;\n    cin >> m >> a >> c;\n');

export const practices = {
  'nhieu-uoc': {
    id: 'nhieu-uoc', title: 'Số nhiều ước nhất', reference: 'python',
    statement: `<p>Trong các số từ 1 đến n, số nào có nhiều ước nhất? Nếu có nhiều số như vậy, in số nhỏ nhất.</p>
    ${io('Một số nguyên n.', 'Số có nhiều ước nhất.', '10', '6')}
    <p>Giới hạn: 1 ≤ n ≤ 12.000.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'for i từ 1 tới n, bên trong là for (j = i; j <= n; j += i). Với n = 1 triệu, tổng cộng khoảng bao nhiêu bước?', options: [
      ['1.000 tỷ, vì có hai vòng lồng nhau', false, 'Vòng trong không phải lúc nào cũng chạy n lần. Khi i = 1.000, nó chỉ chạy 1.000 lần.'],
      ['14 triệu', true, 'Vòng trong chạy n / i lần. Cộng n/1 + n/2 + n/3 + … được khoảng 14 × n. Hai vòng lồng nhau chưa chắc là n².'],
      ['2 triệu', false, 'Riêng i = 1 đã là 1 triệu bước, i = 2 thêm 500 nghìn, i = 3 thêm 333 nghìn, và còn tiếp.']
    ] },
    problem: {
      subtasks: [{ points: 30, text: 'n ≤ 10.000', ok: toi(1e4) }, { points: 30, text: 'n ≤ 300.000', ok: toi(3e5) }, { points: 40, text: 'n ≤ 12.000.000', ok: toi(1.2e7) }],
      makeTests: tests(() => [N(0, 10), N(0, 1), N(0, 3), N(0, 5039), N(0, 10000), N(1, 300000), N(1, 83160), N(1, 110879), N(2, 12000000), N(2, 7207199), N(2, 10810800)], ({ n }) => KY_LUC.filter(x => x <= n).pop()),
      sample: { stdin: '10\n', want: '6' }, starter: khungN, describe: t => `n = ${fmt(t.n)}`,
      slowHint: 'Đang đếm ước của từng số riêng lẻ. Thử làm ngược lại: với mỗi i, cộng 1 ước cho mọi bội của i.',
      solution: mau(khungN, '    vector<int> uoc(n + 1, 0);\n    for (int i = 1; i <= n; i++)\n        for (int j = i; j <= n; j += i) uoc[j]++;   // i là ước của mọi bội j\n    int best = 1;\n    for (int i = 2; i <= n; i++)\n        if (uoc[i] > uoc[best]) best = i;\n    cout << best << "\\n";')
    },
    tips: ['Thay vì hỏi "x có những ước nào?", hãy hỏi "i là ước của những số nào?".', 'i là ước của i, 2i, 3i, … Tạo vector uoc có n + 1 phần tử, rồi tăng uoc[j] cho mọi bội j của i.', 'Vòng trong là for (int j = i; j <= n; j += i). Sau đó tìm vị trí lớn nhất, dùng dấu > để giữ số nhỏ hơn.'],
    after: 'Đếm bước của vòng lồng nhau bằng cách cộng số lần chạy của vòng trong, đừng nhân máy móc. Tổng n/1 + n/2 + … + n/n là khoảng n log n.'
  },
  'nhieu-nguyen-to': {
    id: 'nhieu-nguyen-to', title: 'Nhiều số nguyên tố', reference: 'python',
    statement: `<p>Cho T số nguyên. Đếm xem có bao nhiêu số nguyên tố trong đó. Số nguyên tố là số lớn hơn 1, chỉ chia hết cho 1 và chính nó.</p>
    ${io('Dòng 1: T.<br>T dòng tiếp theo, mỗi dòng một số x.', 'Số lượng số nguyên tố.', '4\n7\n1\n9\n2', '2')}
    <p>Giới hạn: 1 ≤ T ≤ 1.000, 1 ≤ x ≤ 10<sup>9</sup>. Thời gian: 3 giây.</p>`,
    predict: { q: 'Có 1.000 số, mỗi số khoảng 1 tỷ. Với mỗi số, thử i từ 2 tới căn của nó. Tổng cộng tối đa bao nhiêu bước?', options: [
      ['Khoảng 32 nghìn', false, 'Đó mới là số bước cho một số. Còn phải nhân với 1.000 số.'],
      ['Khoảng 32 triệu', true, 'Căn của 1 tỷ là khoảng 32 nghìn, nhân với 1.000 số. Đề có nhiều câu hỏi thì luôn nhân thêm số câu hỏi.'],
      ['Khoảng 1.000 tỷ', false, 'Đó là khi thử i tới tận x. Dừng ở căn thì ít hơn nhiều.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'x ≤ 10.000', ok: t => t.a.length <= 1000 && t.a.every(x => x >= 1 && x <= 1e4) }, { points: 60, text: 'x ≤ 10⁹', ok: t => t.a.length <= 1000 && t.a.every(x => x >= 1 && x <= 1e9) }],
      makeTests: tests(() => [P(0, [7, 1, 9, 2]), P(0, [1]), P(0, [4, 25, 49]), P(0, rand(91, 1000, 1, 10000)), P(1, ntLon(1000)), P(1, [999999937, 1000000000, 31607 ** 2]), P(1, [1, 999999937]), P(1, rand(92, 1000, 1, 1e9))], ({ a }) => a.filter(laNT).length),
      sample: { stdin: '4\n7\n1\n9\n2\n', want: '2' }, starter: khungT,
      describe: t => t.a.length <= 5 ? `Các số ${t.a.map(fmt).join(', ')}` : `${fmt(t.a.length)} số, lớn nhất là ${fmt(Math.max(...t.a))}`,
      slowHint: 'Số nguyên tố là trường hợp chậm nhất: không có ước nào để dừng sớm. Chỉ cần thử i tới căn của x.',
      solution: khungT.replace(VIET_T, () => '        bool nt = x > 1;                      // 1 không phải số nguyên tố\n        for (int i = 2; i * i <= x; i++)      // chỉ thử tới căn của x\n            if (x % i == 0) { nt = false; break; }\n        if (nt) dem++;\n')
    },
    tips: ['Giả sử x là số nguyên tố, rồi tìm một ước để bác bỏ. Nhớ xét riêng x = 1.', 'Ước đi theo cặp i và x / i, nên chỉ cần thử tới khi i * i > x.', 'bool nt = x > 1; for (int i = 2; i * i <= x; i++) if (x % i == 0) { nt = false; break; }'],
    after: 'T × √x là 32 triệu bước, kịp. Nếu T lên tới 1 triệu thì cách này không còn kịp, và phải tính sẵn mọi số nguyên tố trước khi trả lời.'
  },
  'xep-hang': {
    id: 'xep-hang', title: 'Xếp hàng mua vé', reference: 'python',
    statement: `<p>Có n người đứng xếp hàng, đánh số từ 1 đến n. Người đứng đầu mua vé rồi ra về. Người kế tiếp nhường chỗ, đi xuống cuối hàng. Cứ lặp lại như vậy cho tới khi còn một người. Người đó mang số mấy?</p>
    ${io('Một số nguyên n.', 'Số của người còn lại.', '5', '2')}
    <p>Với n = 5: 1 ra về, 2 xuống cuối, 3 ra về, 4 xuống cuối, 5 ra về, 2 xuống cuối, 4 ra về. Còn lại số 2.</p>
    <p>Giới hạn: 1 ≤ n ≤ 1.000.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'vector a có 1 triệu phần tử. Lệnh a.erase(a.begin()) làm bao nhiêu việc?', options: [
      ['Một bước, vì chỉ là một lệnh', false, 'Một dòng code có thể giấu cả một vòng lặp bên trong.'],
      ['Khoảng 1 triệu bước', true, 'Các phần tử của vector nằm sát nhau. Xóa phần tử đầu thì mọi phần tử còn lại phải dời sang trái một ô. pop(0) của Python cũng vậy.'],
      ['Khoảng 20 bước', false, 'Con số đó là của tìm kiếm nhị phân. Ở đây mọi phần tử đều phải dời chỗ.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'n ≤ 10.000', ok: toi(1e4) }, { points: 60, text: 'n ≤ 1.000.000', ok: toi(1e6) }],
      makeTests: tests(() => [N(0, 5), N(0, 1), N(0, 2), N(0, 8), N(0, 10000), N(1, 1000000), N(1, 524288), N(1, 999999)], cuoiHang),
      sample: { stdin: '5\n', want: '2' }, starter: khungN, describe: t => `n = ${fmt(t.n)}`,
      slowHint: 'Nếu bạn dùng erase ở đầu vector, mỗi lần xóa phải dời mọi phần tử còn lại. Hãy dùng queue.',
      solution: mau(khungN, '    queue<int> q;\n    for (int i = 1; i <= n; i++) q.push(i);\n    while (q.size() > 1) {\n        q.pop();              // người đầu ra về\n        q.push(q.front());    // người kế tiếp xuống cuối hàng\n        q.pop();\n    }\n    cout << q.front() << "\\n";')
    },
    tips: ['Làm đúng như đề kể. Cần một cấu trúc lấy ra ở đầu và thêm vào ở cuối đều nhanh.', 'C++ có sẵn: queue<int> q; với q.push(x), q.front(), q.pop().', 'Khi q.size() > 1: pop người đầu, push(q.front()) rồi pop lần nữa.'],
    after: 'Các lệnh có sẵn cũng tốn bước. Nên nhớ: push_back nhanh, còn erase và insert ở đầu vector tốn tới n bước.'
  },
  'ghe-da-ngoi': {
    id: 'ghe-da-ngoi', title: 'Ghế đã ngồi', reference: 'python',
    statement: `<p>Có m chiếc ghế xếp thành vòng tròn, đánh số từ 0 đến m − 1. Bạn bắt đầu ở ghế 0. Mỗi lượt, từ ghế x bạn nhảy sang ghế (a × x + c) % m. Trò chơi dừng khi bạn nhảy tới một ghế đã từng ngồi. Hỏi bạn đã ngồi bao nhiêu ghế khác nhau, tính cả ghế 0?</p>
    ${io('Ba số m, a, c.', 'Số ghế khác nhau đã ngồi.', '10 2 1', '5')}
    <p>Với ví dụ: 0 → 1 → 3 → 7 → 5 → 1. Ghế 1 đã ngồi rồi nên dừng.</p>
    <p>Giới hạn: 1 ≤ m ≤ 1.000.000, 1 ≤ a ≤ 1.000, 0 ≤ c ≤ 1.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'Lưu các ghế đã ngồi vào một danh sách. Mỗi lượt, duyệt lại cả danh sách để xem ghế mới có trong đó chưa. Ngồi 1 triệu ghế thì tốn khoảng bao nhiêu bước?', options: [
      ['1 triệu', false, 'Đó là số lượt nhảy. Mỗi lượt còn phải duyệt lại danh sách, và danh sách dài dần.'],
      ['20 triệu', false, 'Danh sách không được sắp xếp, nên mỗi lần phải xem từng ghế một.'],
      ['500 tỷ', true, 'Lượt thứ k duyệt k ghế. Cộng 1 + 2 + … + 1 triệu được khoảng 500 tỷ. Cần một cách trả lời "đã ngồi chưa?" trong một bước.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'm ≤ 10.000', ok: okG(1e4) }, { points: 60, text: 'm ≤ 1.000.000', ok: okG(1e6) }],
      makeTests: tests(() => [G(0, 10, 2, 1), G(0, 1, 1, 0), G(0, 7, 1, 1), G(0, 10000, 21, 7), G(1, 1000000, 21, 7), G(1, 999983, 5, 3), G(1, 1000000, 1000, 999)], soGhe),
      sample: { stdin: '10 2 1\n', want: '5' }, starter: khungG, describe: t => `m = ${fmt(t.m)}, a = ${t.a}, c = ${t.c}`,
      slowHint: 'Nếu bạn đang duyệt lại các ghế cũ, hãy đánh dấu bằng mảng. Nếu bạn chỉ dừng khi về ghế 0, hãy xem lại đề: có thể không bao giờ quay về ghế 0.',
      solution: mau(khungG, '    vector<bool> da(m, false);     // da[x]: ghế x đã ngồi chưa\n    int x = 0, dem = 0;\n    while (!da[x]) {\n        da[x] = true;\n        dem++;\n        x = (a * x + c) % m;\n    }\n    cout << dem << "\\n";')
    },
    tips: ['Số ghế chỉ tới 1 triệu. Có thể dành cho mỗi ghế một ô nhớ riêng.', 'vector<bool> da(m, false); với da[x] cho biết ghế x đã ngồi chưa.', 'Lặp khi !da[x]: đánh dấu da[x] = true, tăng biến đếm, rồi tính ghế tiếp theo.'],
    after: 'Câu hỏi "đã gặp chưa?" lặp lại nhiều lần thì đánh dấu bằng mảng, mỗi lần hỏi chỉ một bước. Cách này dùng được khi giá trị không quá lớn, khoảng vài triệu trở xuống.'
  }
};
