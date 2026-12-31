// Vét cạn: liệt kê đủ, không trùng, và bớt vòng lặp bằng cách suy ra biến cuối.
import { fmt } from '../../dom.js';
import { khung, mau, tests, io } from '../practice.js';
import { fillIn } from '../../widgets/fill-in.js';
import { cases } from '../../widgets/cases.js';
import { race } from '../../widgets/race.js';

export function solve({ n, m }) {
  const d = 3 * m - n; let r = 0;
  for (let x = 0; x <= n && 14 * x <= d; x++) { const con = d - 14 * x; if (con % 8 === 0 && n - x - con / 8 >= 0) r++; }
  return r;
}
const T = (sub, n, m) => ({ sub, n, m, doc: `${n} ${m}\n` }), upTo = k => t => t.n >= 1 && t.n <= k && t.m >= 1 && t.m <= 5e7;
const starter = khung('    int n, m;\n    cin >> n >> m;\n');

const level = {
  id: 'quen-chia-het', title: 'Nửa con trâu', tag: 'Vét cạn',
  task: 'Vẫn bài trâu ăn cỏ: n con trâu, m bó cỏ, có bao nhiêu cách chia? Code của một bạn cùng lớp chỉ dùng hai vòng lặp, nhưng quên một điều kiện. Tìm n và m làm code sai.',
  rules: 'n từ 1 đến 100, m từ 1 đến 500',
  fields: [{ key: 'n', label: 'Số trâu n', value: '12', small: true }, { key: 'm', label: 'Số bó cỏ m', value: '12', small: true }],
  parse: f => { const n = f.n.trim(), m = f.m.trim(); return !/^\d{1,3}$/.test(n) || +n < 1 || +n > 100 ? { error: 'n phải là một số nguyên từ 1 đến 100.' } : !/^\d{1,3}$/.test(m) || +m < 1 || +m > 500 ? { error: 'm phải là một số nguyên từ 1 đến 500.' } : { n: +n, m: +m }; },
  wrong: ({ n, m }) => { let r = 0; for (let x = 0; x <= n; x++) for (let y = 0; x + y <= n; y++) if (5 * x + 3 * y + Math.floor((n - x - y) / 3) === m) r++; return r; },
  right: solve, stdin: ({ n, m }) => `${n} ${m}\n`, size: ({ n }) => n, amount: s => `n = ${s}`, par: 2,
  cpp: `int n, m;
cin >> n >> m;
int dem = 0;
for (int x = 0; x <= n; x++)
    for (int y = 0; x + y <= n; y++) {
        int z = n - x - y;
        if (5 * x + 3 * y + z / 3 == m)
            dem++;
    }
cout << dem;`,
  hints: ['Phép chia nào trong code có thể bị lẻ?', 'Nếu có 4 trâu già thì chúng ăn mấy bó? Code tính ra mấy?', 'Thử n rất nhỏ, sao cho số trâu già là 1 hoặc 2.'],
  why: 'z / 3 là phép chia hai số nguyên nên bỏ phần lẻ. Một con trâu già bị tính là ăn 0 bó, và code đếm cả những cách chia không có thật.',
  fix: 'Thêm điều kiện z % 3 == 0.',
  sign: 'Suy ra một biến bằng phép chia: luôn kiểm tra có chia hết không, và kết quả có âm không.'
};

export const lesson = {
  id: 'tram-trau', title: 'Trăm trâu trăm cỏ', reference: 'python',
  statement: `<p>Theo bài toán dân gian: trâu đứng ăn năm, trâu nằm ăn ba, lụ khụ trâu già ba con một bó. Có n con trâu và m bó cỏ. Mỗi trâu đứng ăn 5 bó, mỗi trâu nằm ăn 3 bó, cứ ba trâu già ăn chung 1 bó. Hỏi có bao nhiêu cách chia số trâu đứng, nằm và già để ăn vừa hết cỏ?</p>
    ${io('Hai số n và m.', 'Số cách chia. In 0 nếu không có cách nào.', '100 100', '4')}
    <p>Mỗi loại trâu có thể có 0 con. Số trâu già phải chia hết cho 3.</p>
    <p>Giới hạn: 1 ≤ n ≤ 10.000.000, 1 ≤ m ≤ 50.000.000. Thời gian: 3 giây.</p>`,
  problem: {
    subtasks: [{ points: 30, text: 'n ≤ 200', ok: upTo(200) }, { points: 30, text: 'n ≤ 10.000', ok: upTo(1e4) }, { points: 40, text: 'n ≤ 10.000.000', ok: upTo(1e7) }],
    makeTests: tests(() => [T(0, 100, 100), T(0, 2, 3), T(0, 5, 25), T(0, 200, 300), T(0, 3, 1), T(1, 10000, 30000), T(1, 9999, 9999), T(1, 10000, 3), T(2, 1e7, 3e7), T(2, 1e7, 1e7), T(2, 9999999, 5e7)], solve),
    sample: { stdin: '100 100\n', want: '4' }, starter, describe: t => `n = ${fmt(t.n)}, m = ${fmt(t.m)}`,
    slowHint: 'Đếm xem code thử bao nhiêu trường hợp. Có biến nào suy ra được từ các biến đã chọn, thay vì phải thử?',
    revisit: { score: 60, gate: 3, text: 'Xem lại cửa 3: bớt thêm một vòng' },
    solution: mau(starter, '    long long d = 3LL * m - n;          // 14x + 8y = 3m - n\n    int dem = 0;\n    for (int x = 0; x <= n && 14LL * x <= d; x++) {\n        long long con = d - 14LL * x;\n        if (con % 8 != 0) continue;     // y phải là số nguyên\n        long long y = con / 8;\n        if (n - x - y >= 0) dem++;      // số trâu già không âm\n    }\n    cout << dem << "\\n";')
  },
  understand: {
    widget: fillIn, params: {
      intro: 'Thử với n = 100, m = 100. Giả sử có 4 trâu đứng và 18 trâu nằm.',
      rows: [
        { label: 'Số trâu già', answer: 78, hint: 'Cả đàn có 100 con, đã biết 4 con đứng và 18 con nằm.' }, { label: 'Số bó trâu đứng và nằm ăn', answer: 74, hint: '4 × 5 + 18 × 3.' },
        { label: 'Số bó trâu già ăn', answer: 26, hint: 'Ba con một bó, nên lấy số trâu già chia cho 3.' }, { label: 'Tổng số bó', answer: 100, hint: 'Cộng hai số bó vừa tính.' }],
      end: 'Đúng, vừa hết 100 bó. Đây là một cách chia.'
    },
    after: 'Bạn không phải đoán số trâu già: biết hai loại kia là tính ra được. Nhớ điều này, cửa 3 sẽ dùng.'
  },
  limits: {
    intro: 'Vét cạn là thử mọi trường hợp. Trước khi viết, hãy đếm xem có bao nhiêu trường hợp. Coi mỗi trường hợp tốn một bước, và 3 giây làm được 300 triệu bước.',
    widget: cases, params: {
      rounds: [
        { n: 10, why: 'Với n = 10, vét kiểu nào cũng kịp. Đề cho n nhỏ như vậy thường là gợi ý nên vét cạn.' },
        { n: 20, why: 'Mọi thứ tự đã lên tới hàng tỷ tỷ, còn mọi tập con mới khoảng 1 triệu. Thấy n ≤ 20, hãy nghĩ tới tập con.' },
        { n: 500, why: 'Tập con không còn hy vọng, nhưng bộ ba mới khoảng 20 triệu.' },
        { n: 5000, why: 'Bộ ba lên tới 20 tỷ. Chỉ còn mọi cặp là kịp.' }],
      end: 'Nhìn n là biết được vét kiểu nào.'
    },
    questions: [{ q: 'Bài này: thử mọi x, y, z từ 0 tới n bằng ba vòng lặp. Cách này được mấy điểm?', options: [
      ['0 điểm', false, 'Với n = 200 chỉ có khoảng 8 triệu trường hợp, vẫn kịp.'],
      ['30 điểm', true, 'n = 200 cần 8 triệu bước, kịp. n = 10.000 cần 1.000 tỷ bước, không kịp.'],
      ['60 điểm', false, 'n = 10.000 thì ba vòng lặp cần 1.000 tỷ bước, mất gần 3 giờ.']
    ] }, { q: 'Số trâu đứng x phải thử bắt đầu từ mấy?', options: [
      ['Từ 1', false, 'Đề nói mỗi loại có thể có 0 con. Bắt đầu từ 1 sẽ bỏ sót: với 100 trâu 100 cỏ, chỉ đếm được 3 cách.'],
      ['Từ 0', true, 'Có cách chia không có trâu đứng nào: 25 trâu nằm và 75 trâu già. Vét cạn mà sót trường hợp thì không còn là vét cạn.'],
      ['Từ 5', false, '5 là số bó mỗi trâu đứng ăn, không phải số trâu.']
    ] }]
  },
  approach: {
    question: { q: 'Đã chọn x trâu đứng và y trâu nằm. Làm gì với số trâu già z?', options: [
      ['Thử mọi z từ 0 tới n', false, 'Chỉ có đúng một z làm đủ n con. Thử những giá trị còn lại là phí công.'],
      ['Tính luôn z = n - x - y', true, 'Tổng phải là n, nên z không còn gì để chọn. Bớt được cả một vòng lặp.'],
      ['Lấy z = m - 5x - 3y', false, 'Đó là số bó cỏ còn lại cho trâu già, không phải số trâu già.']
    ] },
    why: { title: 'Biến suy ra được thì đừng thử', text: 'Điều kiện x + y + z = n cho biết z, nên chỉ còn hai vòng lặp. Cách này được 60 điểm. Đề còn một điều kiện nữa, dùng nốt nó thì bớt được thêm một vòng:',
      steps: [
        ['5x + 3y + z/3 = m', 'Số bó cỏ vừa hết.'],
        ['15x + 9y + z = 3m', 'Nhân cả hai vế với 3 cho hết phân số.'],
        ['x + y + z = n', 'Tổng số trâu.'],
        ['14x + 8y = 3m − n', 'Lấy dòng 2 trừ dòng 3, z biến mất.'],
        ['y = (3m − n − 14x) / 8', 'Biết x là tính được y.']],
      after: 'Vậy chỉ cần thử x. Với mỗi x, kiểm tra y là số nguyên, và cả y lẫn z = n − x − y đều không âm.', lab: 'So ba cách' },
    widget: race, params: { maxN: 1e7, label: 'Số trâu', algos: [['3 vòng', n => n ** 3], ['2 vòng', n => n * n], ['1 vòng', n => n]] }
  },
  tips: ['Bắt đầu bằng hai vòng lặp cho x và y, tính z = n - x - y. Cách này chắc chắn được 60 điểm.', 'Để bỏ vòng lặp y: 14x + 8y = 3m - n. Với mỗi x, tính con = 3m - n - 14x.', 'con phải không âm và chia hết cho 8. Khi đó y = con / 8, và cần n - x - y >= 0. Điều kiện z chia hết cho 3 tự đúng.'],
  review: {
    level,
    question: { q: 'Đếm số bộ (a, b, c, d) từ 0 tới n có tổng bằng S. Cần mấy vòng lặp?', options: [
      ['Bốn', false, 'Biết a, b, c thì d = S - a - b - c. Không cần thử d.'],
      ['Ba', true, 'Một điều kiện dạng "tổng bằng" bớt được một vòng lặp. Nhớ kiểm tra d nằm trong khoảng 0 tới n.'],
      ['Một', false, 'Chỉ có một điều kiện nên chỉ suy ra được một biến.']
    ] }
  }
};
