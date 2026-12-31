// Độ phức tạp: cùng một bài, ba cách làm S², S và √S bước.
import { fmt } from '../../dom.js';
import { khung, mau, tests, io } from '../practice.js';
import { fillIn } from '../../widgets/fill-in.js';
import { growth } from '../../widgets/growth.js';
import { race } from '../../widgets/race.js';

export function solve(S) { let best = 0; for (let a = 1; a * a <= S; a++) if (S % a === 0) best = 2 * (a + S / a); return best; }
const T = (sub, S) => ({ sub, S, doc: S + '\n' }), upTo = m => t => t.S >= 1 && t.S <= m;
const starter = khung('    long long S;\n    cin >> S;\n');

const level = {
  id: 'quen-hinh-vuong', title: 'Dừng sớm một bước', tag: 'Độ phức tạp',
  task: 'Tìm hình chữ nhật diện tích S, cạnh nguyên, có chu vi nhỏ nhất. Code của một bạn cùng lớp chạy rất nhanh, nhưng có lúc sai. Tìm S làm code sai.',
  rules: 'S là số nguyên từ 1 đến 10.000',
  fields: [{ key: 's', label: 'Diện tích S', value: '12', small: true }],
  parse: f => { const s = f.s.trim(); return /^\d{1,5}$/.test(s) && +s >= 1 && +s <= 10000 ? { S: +s } : { error: 'S phải là một số nguyên từ 1 đến 10000.' }; },
  wrong: ({ S }) => { let best = 2 * (1 + S); for (let a = 1; a * a < S; a++) if (S % a === 0) best = 2 * (a + S / a); return best; },
  right: ({ S }) => solve(S), stdin: ({ S }) => S + '\n', size: ({ S }) => S, amount: s => `S = ${fmt(s)}`, par: 4,
  cpp: `int S;
cin >> S;
int best = 2 * (1 + S);
for (int a = 1; a * a < S; a++)
    if (S % a == 0)
        best = 2 * (a + S / a);
cout << best;`,
  hints: ['Vòng lặp dừng khi nào? Cạnh a lớn nhất được thử là bao nhiêu?', 'Hình nào có chu vi nhỏ nhất khi hai cạnh được phép bằng nhau?', 'Thử một S là số chính phương.'],
  why: 'Điều kiện a * a < S bỏ qua trường hợp hai cạnh bằng nhau. Khi S là số chính phương, hình vuông mới là đáp án, và code không bao giờ thử tới nó.',
  fix: 'Viết a * a <= S.',
  sign: 'Vòng lặp tới căn bậc hai: luôn thử một số chính phương.'
};

export const lesson = {
  id: 'hang-rao', title: 'Hàng rào ngắn nhất', reference: 'python',
  statement: `<p>Bác Tư muốn rào một mảnh vườn hình chữ nhật có diện tích đúng S mét vuông. Hai cạnh phải là số nguyên mét. Hàng rào ngắn nhất dài bao nhiêu mét?</p>
    ${io('Một số nguyên S.', 'Chu vi nhỏ nhất.', '12', '14')}
    <p>Giới hạn: 1 ≤ S ≤ 10<sup>12</sup>, tức 1.000 tỷ. Thời gian: 3 giây.</p>`,
  problem: {
    subtasks: [{ points: 30, text: 'S ≤ 1.000', ok: upTo(1000) }, { points: 30, text: 'S ≤ 100 triệu', ok: upTo(1e8) }, { points: 40, text: 'S ≤ 1.000 tỷ', ok: upTo(1e12) }],
    makeTests: tests(() => [T(0, 12), T(0, 36), T(0, 1), T(0, 997), T(0, 1000), T(1, 1e8), T(1, 99999989), T(1, 86400), T(1, 1e6), T(2, 1e12), T(2, 999999999989), T(2, 999999 ** 2), T(2, 735134400)], t => solve(t.S)),
    sample: { stdin: '12\n', want: '14' }, starter,
    solution: mau(starter, '    long long best = 0;\n    for (long long a = 1; a * a <= S; a++)\n        if (S % a == 0) best = 2 * (a + S / a);   // a càng gần căn của S, chu vi càng nhỏ\n    cout << best << "\\n";'),
    describe: t => `S = ${fmt(t.S)}`,
    slowHint: 'Đếm xem code thử bao nhiêu giá trị của a. Nếu bạn đã dừng ở căn của S mà vẫn quá giờ, hãy xem kiểu của a: với a là int, a * a có thể tràn số và vòng lặp không dừng đúng lúc.',
    overflowHint: 'có phép nhân vượt quá sức chứa của int. Khai báo a kiểu long long.', recheck: 9, // S = 10¹²
    revisit: { score: 60, gate: 3, text: 'Xem lại cửa 3: dừng ở đâu' }
  },
  understand: {
    widget: fillIn, params: {
      intro: 'Với S = 12, có ba hình chữ nhật: 1 × 12, 2 × 6 và 3 × 4. Tính chu vi từng hình, rồi làm tiếp với S = 36.',
      rows: [
        { label: 'Chu vi 1 × 12', answer: 26, hint: 'Chu vi là 2 × (1 + 12).' }, { label: 'Chu vi 2 × 6', answer: 16, hint: 'Chu vi là 2 × (2 + 6).' },
        { label: 'Chu vi 3 × 4', answer: 14, hint: 'Chu vi là 2 × (3 + 4).' }, { label: 'S = 36, chu vi nhỏ nhất', answer: 24, hint: 'Hai cạnh được phép bằng nhau.' }],
      end: 'Đúng cả bốn.'
    },
    after: 'Hai cạnh càng gần nhau thì chu vi càng nhỏ. Nhớ điều này, lát nữa sẽ dùng.'
  },
  limits: {
    intro: 'Bài này có cách làm rất dễ nghĩ ra: thử hết. Câu hỏi là thử hết có kịp không. Muốn biết thì phải đếm số bước, và xem số bước tăng thế nào khi n tăng.',
    widget: growth, params: {
      items: [
        { code: 'for (long long i = 1; i <= n; i++)\n    buoc++;', n: 100, count: n => { let b = 0; for (let i = 1; i <= n; i++) b++; return b; }, why: 'Một vòng lặp chạy n lần. Viết gọn là O(n).' },
        { code: 'for (long long i = 1; i <= n; i++)\n    for (long long j = 1; j <= n; j++)\n        buoc++;', n: 100, count: n => { let b = 0; for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) b++; return b; }, why: 'Mỗi giá trị của i kéo theo n bước của j, tổng cộng n × n. Viết gọn là O(n²).' },
        { code: 'for (long long i = 1; i * i <= n; i++)\n    buoc++;', n: 100, count: n => { let b = 0; for (let i = 1; i * i <= n; i++) b++; return b; }, why: 'Vòng lặp dừng khi i vượt căn của n. Viết gọn là O(√n). Căn của 2 vào khoảng 1,4.' },
        { code: 'for (long long i = 1; i <= n; i *= 2)\n    buoc++;', n: 100, count: n => { let b = 0; for (let i = 1; i <= n; i *= 2) b++; return b; }, why: 'i tự gấp đôi, nên n gấp đôi chỉ cần thêm một lần lặp. Viết gọn là O(log n).' }],
      end: 'Bốn kiểu này có mặt trong hầu hết các bài thi.'
    },
    questions: [{ q: 'Khi ước lượng, coi máy làm được 100 triệu bước mỗi giây. Thử mọi a từ 1 tới S, với S = 1.000 tỷ, thì mất bao lâu?', options: [
      ['Khoảng 10 giây', false, '1.000 tỷ chia cho 100 triệu là 10.000, không phải 10.'],
      ['Gần 3 giờ', true, '10¹² chia cho 10⁸ là 10.000 giây. Code đơn giản có thể chạy nhanh hơn mốc này cả chục lần, nhưng vẫn quá xa 3 giây.'],
      ['Dưới 1 giây', false, 'Một giây chỉ được khoảng 100 triệu bước, còn ở đây cần 1.000 tỷ bước.']
    ] }, { q: 'Thử mọi cặp cạnh (a, b), mỗi cạnh từ 1 tới S. Cách này được mấy điểm?', options: [
      ['0 điểm', false, 'Với S ≤ 1.000 thì S² chỉ là 1 triệu bước, vẫn kịp.'],
      ['30 điểm', true, 'S = 1.000 cần 1 triệu bước, kịp. S = 100 triệu cần 10¹⁶ bước, không kịp. Khi thi, đây vẫn là 30 điểm nên lấy trước.'],
      ['60 điểm', false, 'Với S = 100 triệu thì S² là 10¹⁶ bước, mất hơn 3 năm.']
    ] }]
  },
  approach: {
    question: { q: 'Thử a tăng dần từ 1, cạnh kia là S / a. Tới lúc nào thì chắc chắn dừng được?', options: [
      ['Khi a vượt quá S / 2', false, 'Đúng là không cần thử nữa, trừ chính S. Nhưng S / 2 vẫn là 500 tỷ bước.'],
      ['Khi a × a vượt quá S', true, 'Từ đó trở đi a lớn hơn cạnh kia, và ta chỉ gặp lại những hình cũ bị lật ngang.'],
      ['Khi gặp ước đầu tiên lớn hơn 1', false, 'Với S = 12, ước đầu tiên là 2, cho chu vi 16. Hình 3 × 4 còn tốt hơn.']
    ] },
    why: { title: 'Mỗi hình chỉ cần xét một lần', text: 'Hình 3 × 4 và 4 × 3 là một. Trong hai cạnh luôn có một cạnh không vượt quá căn của S, nên chỉ cần thử cạnh đó. Với S = 1.000 tỷ, căn của S là 1 triệu: từ 1.000 tỷ bước còn 1 triệu bước. Thêm nữa, a càng gần căn thì hai cạnh càng gần nhau, nên hình tìm được sau cùng chính là đáp án.', lab: 'So ba cách' },
    widget: race, params: { maxN: 1e12, label: 'Diện tích', name: 'S', algos: [['O(S²)', n => n * n], ['O(S)', n => n], ['O(√S)', n => Math.sqrt(n)]] }
  },
  tips: ['Chỉ cần một vòng lặp theo a. Cạnh kia là S / a, khi S % a == 0.', 'Điều kiện lặp là a * a <= S. Khai báo a kiểu long long để a * a không tràn.', 'Mỗi lần gặp một ước, tính 2 * (a + S / a). Giá trị sau luôn nhỏ hơn giá trị trước, nên cứ ghi đè.'],
  review: {
    level,
    question: { q: 'Bài nào cũng rút được từ n bước xuống √n bước bằng cách này?', options: [
      ['Tính tổng n số cho trước', false, 'Mỗi số phải được đọc ít nhất một lần, nên không thể ít hơn n bước.'],
      ['Đếm xem n có bao nhiêu ước', true, 'Các ước cũng đi theo cặp a và n / a. Chỉ cần thử a tới căn của n, mỗi lần đếm hai ước, riêng a = n / a thì đếm một.'],
      ['Tìm số lớn nhất trong dãy n số', false, 'Bỏ qua số nào thì số đó có thể chính là số lớn nhất.']
    ] }
  }
};
