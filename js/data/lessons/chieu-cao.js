// Sắp xếp: xếp xong thì những giá trị gần nhau đứng cạnh nhau.
import { fmt } from '../../dom.js';
import { list } from '../input.js';
import { khung, mau, tests, io } from '../practice.js';
import { rand } from '../random.js';
import { closest, between } from '../../widgets/near.js';
import { race } from '../../widgets/race.js';

export function solve(a) { const b = [...a].sort((x, y) => x - y); let r = Infinity; for (let i = 1; i < b.length; i++) r = Math.min(r, b[i] - b[i - 1]); return r; }
const day = a => `${a.length}\n${a.join(' ')}\n`, D = (sub, a) => ({ sub, a, doc: day(a) }), N = 200000;
const ok = (n, xep) => t => t.a.length >= 2 && t.a.length <= n && t.a.every((x, i) => x >= 1 && x <= 2000000 && (!xep || i === 0 || t.a[i - 1] <= x));
// Hai bạn bất kỳ lệch ít nhất 6, để không cách nào được dừng sớm khi gặp hai bạn bằng nhau.
const thua = Array.from({ length: N }, (_, i) => i * 10 + 1 + i * 7919 % 5), tron = (a, b) => a.map((_, i) => a[(i * 77773 + b) % a.length]);
const starter = khung('    int n;\n    cin >> n;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n');

const level = {
  id: 'quen-sap-xep', title: 'So với bạn bên cạnh', tag: 'Sắp xếp',
  task: 'Tìm chênh lệch nhỏ nhất giữa hai bạn bất kỳ. Code của một bạn cùng lớp chỉ so hai bạn đứng cạnh nhau. Tìm dãy làm code sai.',
  rules: '2 đến 10 số, mỗi số từ 1 đến 200',
  fields: [{ key: 'a', label: 'Chiều cao các bạn', value: '150 153 160 158' }],
  parse: f => { const a = list(f.a, { min: 2, max: 10, lo: 1, hi: 200 }); return typeof a === 'string' ? { error: a } : { a }; },
  wrong: ({ a }) => Math.min(...a.slice(1).map((x, i) => Math.abs(x - a[i]))),
  right: ({ a }) => solve(a), stdin: ({ a }) => day(a), size: ({ a }) => a.length, unit: 'số', par: 3,
  cpp: `int n;
cin >> n;
vector<int> a(n);
for (int i = 0; i < n; i++) cin >> a[i];
int best = INT_MAX;
for (int i = 1; i < n; i++)
    best = min(best, abs(a[i] - a[i - 1]));
cout << best;`,
  hints: ['Code so những cặp nào, và bỏ qua những cặp nào?', 'Khi nào hai bạn gần bằng nhau lại không đứng cạnh nhau?', 'Đặt một bạn rất cao vào giữa hai bạn gần bằng nhau.'],
  why: 'Chỉ khi dãy đã được xếp thì cặp gần nhau nhất mới chắc chắn đứng cạnh nhau. Dãy này chưa xếp, nên code bỏ sót cặp đứng xa nhau.',
  fix: 'Thêm sort(a.begin(), a.end()); trước vòng lặp so sánh.',
  sign: 'Chỉ so với phần tử bên cạnh: kiểm tra xem dãy đã được xếp chưa.'
};

export const lesson = {
  id: 'chieu-cao', title: 'Hai bạn cao gần bằng nhau nhất', reference: 'python',
  statement: `<p>Trường cần chọn hai bạn cao gần bằng nhau nhất để cầm hai đầu băng rôn. Chiều cao được đo bằng máy, tính bằng micromet. Hai bạn đó chênh nhau bao nhiêu?</p>
    ${io('Dòng 1: n.<br>Dòng 2: chiều cao của n bạn.', 'Chênh lệch nhỏ nhất giữa hai bạn.', '6\n158 171 149 164 180 169', '2')}
    <p>Giới hạn: 2 ≤ n ≤ 200.000. Mỗi chiều cao từ 1 đến 2.000.000. Có thể có hai bạn cao bằng nhau. Thời gian: 3 giây.</p>`,
  problem: {
    subtasks: [{ points: 30, text: 'n ≤ 1.000', ok: ok(1000) }, { points: 30, text: 'Dãy đã xếp tăng dần', ok: ok(N, true) }, { points: 40, text: 'n ≤ 200.000', ok: ok(N) }],
    makeTests: tests(() => [D(0, [158, 171, 149, 164, 180, 169]), D(0, [5, 9]), D(0, [7, 1, 7]), D(0, [1, 2000000]), D(0, rand(301, 1000, 1, 2000000)), D(1, [1, 4, 6, 11]), D(1, thua), D(1, [3, 3, 3, 3]), D(2, tron(thua, 0)), D(2, tron(thua, 99)), D(2, rand(302, N, 1, 2000000))], t => solve(t.a)),
    sample: { stdin: '6\n158 171 149 164 180 169\n', want: '2' }, starter, size: t => t.a.length,
    describe: t => (t.a.length <= 8 ? `Dãy ${t.a.join(', ')}` : `Dãy ${fmt(t.a.length)} số`),
    slowHint: 'Nếu bạn so mọi cặp, hãy đếm số cặp. Có cách nào để hai bạn gần bằng nhau tự đứng cạnh nhau không?',
    revisit: { score: 30, gate: 3, text: 'Xem lại cửa 3: cặp nào cần xét' },
    solution: mau(starter, '    sort(a.begin(), a.end());           // xếp tăng dần\n    int best = INT_MAX;\n    for (int i = 1; i < n; i++)\n        best = min(best, a[i] - a[i - 1]);   // chỉ cần so hai bạn cạnh nhau\n    cout << best << "\\n";')
  },
  understand: {
    widget: closest, params: { unit: 'cm', rounds: [
      { values: [158, 171, 149, 164, 180, 153, 169, 176], intro: 'Tám bạn đứng lộn xộn, chiều cao tính bằng cm. Bấm vào hai bạn mà bạn cho là gần bằng nhau nhất.', end: 'Giờ làm lại với tám bạn khác, lần này các bạn đã đứng theo thứ tự.' },
      { values: [146, 151, 155, 160, 163, 167, 172, 178], intro: 'Tám bạn đã xếp từ thấp tới cao. Hai bạn nào gần bằng nhau nhất?', end: 'Để ý xem lần này mắt bạn đã so những cặp nào.' }] },
    after: 'Cùng một câu hỏi, nhưng dãy đã xếp thì dễ nhìn hơn hẳn. Cửa 3 sẽ giải thích vì sao.'
  },
  limits: {
    intro: 'Cách dễ nghĩ nhất là so mọi cặp. Cách khác là xếp dãy trước. Hàm sort của C++ cần khoảng n log n bước, trong đó log n chỉ khoảng 18 khi n = 200.000. Kéo thanh trượt để so hai cách.',
    widget: race, params: { maxN: N, label: 'Số bạn', algos: [['So mọi cặp', n => n * n / 2], ['sort', n => n * Math.log2(n)]] },
    questions: [{ q: 'Có 200.000 bạn. So mọi cặp cần khoảng bao nhiêu bước?', options: [
      ['200 nghìn', false, 'Đó là số bạn. Mỗi bạn còn phải so với mọi bạn khác.'],
      ['3,6 triệu', false, 'Đó là n log n, số bước của sort.'],
      ['20 tỷ', true, '200.000 × 200.000 / 2. Chia cho 2 vì cặp (a, b) và cặp (b, a) là một.']
    ] }, { q: 'So mọi cặp thì được mấy điểm?', options: [
      ['30 điểm', true, 'n = 1.000 chỉ có khoảng 500 nghìn cặp. Hai subtask sau có dãy 200.000 số nên không kịp.'],
      ['60 điểm', false, 'Subtask 2 cho dãy đã xếp, nhưng vẫn có tới 200.000 số. So mọi cặp vẫn quá giờ.'],
      ['100 điểm', false, '20 tỷ bước cần khoảng 200 giây theo mốc 100 triệu bước mỗi giây.']
    ] }]
  },
  approach: {
    question: { q: 'Xếp các bạn từ thấp tới cao. Hai bạn gần bằng nhau nhất đứng ở đâu?', options: [
      ['Ở hai đầu hàng', false, 'Hai đầu hàng là bạn thấp nhất và bạn cao nhất, cặp lệch nhau nhiều nhất.'],
      ['Ở giữa hàng', false, 'Không chắc. Ở cửa 1, với dãy chưa xếp, cặp gần nhất là 169 và 171. Xếp lại thì họ đứng thứ 5 và thứ 6 trong 8 bạn.'],
      ['Cạnh nhau, ở một chỗ nào đó', true, 'Ta không biết chỗ nào, nhưng chắc chắn có một cặp gần nhất đứng cạnh nhau. Dưới đây là lý do.']
    ] },
    why: { title: 'Có người đứng giữa thì không cần xét', text: 'Lấy hai bạn a và c không đứng cạnh nhau. Giữa họ có ít nhất một bạn b:',
      steps: [['a ≤ b ≤ c', 'Các bạn đã xếp từ thấp tới cao.'], ['c − a = (c − b) + (b − a)', 'Đoạn dài gồm hai đoạn ngắn.'], ['c − a ≥ b − a', 'Vì c − b không âm.']],
      after: 'Vậy cặp (a, b) tốt hơn hoặc bằng cặp (a, c). Mọi cặp không đứng cạnh nhau đều bỏ qua được, chỉ còn n − 1 cặp phải xét.', lab: 'Tự kiểm tra' },
    widget: between, params: { unit: 'cm', values: [149, 153, 158, 164, 169, 171, 176, 180] }
  },
  tips: ['Xếp dãy tăng dần bằng một lệnh: sort(a.begin(), a.end());', 'Sau khi xếp, duyệt i từ 1 tới n - 1 và so a[i] với a[i - 1]. Bắt đầu từ 1 vì a[0] không có ai đứng trước.', 'Giữ kết quả nhỏ nhất: int best = INT_MAX; rồi best = min(best, a[i] - a[i - 1]);'],
  review: {
    level,
    question: { q: 'Có 200.000 mã vé. Cần biết có hai vé nào trùng mã không. Làm thế nào?', options: [
      ['So mọi cặp vé', false, 'Lại là 20 tỷ bước.'],
      ['Xếp các mã, rồi so hai mã cạnh nhau', true, 'Xếp xong thì các mã bằng nhau đứng liền nhau. Đây vẫn là ý của bài vừa rồi.'],
      ['So mỗi vé với vé đứng sau nó, không cần xếp', false, 'Hai vé trùng mã có thể nằm rất xa nhau trong dãy ban đầu.']
    ] }
  }
};
