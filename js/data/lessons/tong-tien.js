// Tràn số: tổng của các tích, sai ở biến tổng hoặc ở phép nhân.
import { fmt } from '../../dom.js';
import { nums } from '../input.js';
import { rand } from '../random.js';
import { fillIn } from '../../widgets/fill-in.js';
import { intRuler } from '../../widgets/int-ruler.js';
import { castSteps } from '../../widgets/cast-steps.js';

const N_MAX = 1000, V_MAX = 1e6; // tổng tối đa 10^15, vẫn nhỏ hơn 2^53 nên JS tính đúng
export const solve = v => v.reduce((s, [a, b]) => s + a * b, 0);
const T = (sub, v) => ({ sub, v });
const pairs = (seed, n, lo, hi) => { const x = rand(seed, 2 * n, lo, hi); return Array.from({ length: n }, (_, i) => [x[2 * i], x[2 * i + 1]]); };
const same = (n, a, b) => Array.from({ length: n }, () => [a, b]);
const stdin = v => `${v.length}\n${v.map(x => x.join(' ')).join('\n')}\n`;

const subtasks = [
  { points: 40, text: 'Tổng tiền không quá 1 tỷ', ok: t => solve(t.v) <= 1e9 },
  { points: 30, text: 'Tiền mỗi đơn không quá 1 tỷ', ok: t => t.v.every(([a, b]) => a * b <= 1e9) },
  { points: 30, text: 'Không ràng buộc thêm' }
];
const makeTests = () => [
  T(0, [[2, 5], [3, 4], [1, 10]]), T(0, [[1, 1]]), T(0, pairs(1, N_MAX, 1, 1000)), T(0, same(N_MAX, 1000, 1000)),
  T(1, [[1000, V_MAX], [1000, V_MAX], [1000, V_MAX]]), T(1, pairs(2, N_MAX, 20000, 31000)), T(1, same(N_MAX, 1000, V_MAX)),
  T(2, [[V_MAX, V_MAX]]), T(2, pairs(3, N_MAX, 1, V_MAX)), T(2, same(N_MAX, V_MAX, V_MAX))
].map(t => ({ ...t, stdin: stdin(t.v), want: String(solve(t.v)) }));

const starter = `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n), b(n);
    for (int i = 0; i < n; i++) cin >> a[i] >> b[i];

    // Viết phần của bạn ở đây


}
`;
const solution = starter.replace(/    \/\/ Viết[\s\S]*?\n\n\n/, `    long long tong = 0;
    for (int i = 0; i < n; i++)
        tong += (long long)a[i] * b[i];   // ép kiểu trước khi nhân
    cout << tong << "\\n";
`);

const level = {
  id: 'quen-ep-kieu', title: 'Quên ép kiểu', tag: 'Tràn số',
  task: 'Một bạn cùng lớp đã dùng long long cho tổng và tin rằng thế là đủ. Tìm các đơn hàng làm code của bạn ấy sai.',
  rules: '1 đến 5 đơn, số lượng và đơn giá từ 1 đến 1.000.000',
  fields: [{ key: 'v', label: 'Mỗi dòng: số lượng, đơn giá', value: '200 30000\n1500 2000', lines: true }],
  parse: f => {
    const rows = f.v.split('\n').filter(x => x.trim()), v = rows.map(nums);
    if (!rows.length || rows.length > 5) return { error: 'Cần từ 1 đến 5 dòng.' };
    const i = v.findIndex(a => !a || a.length !== 2 || a.some(x => x < 1 || x > V_MAX));
    return i < 0 ? { v } : { error: `Dòng ${i + 1} cần đúng hai số nguyên từ 1 đến 1000000, viết liền không dấu chấm.` };
  },
  wrong: ({ v }) => v.reduce((s, [a, b]) => s + Math.imul(a, b), 0), right: ({ v }) => solve(v),
  stdin: ({ v }) => stdin(v), size: ({ v }) => v.length, unit: 'đơn', par: 1,
  cpp: `int n;
cin >> n;
long long tong = 0;
for (int i = 0; i < n; i++) {
    int a, b;
    cin >> a >> b;
    tong += a * b;
}
cout << tong;`,
  hints: ['tong đủ rộng rồi. Còn phép tính nào khác trong vòng lặp?', 'a * b được tính xong rồi mới cộng vào tong. Nó được tính bằng kiểu gì?', 'Một đơn là đủ. Chọn số lượng và đơn giá có tích lớn hơn 2.147.483.647.'],
  why: 'a và b là int nên a * b cũng là int. Tích vượt 2.147.483.647 thì đã sai trước khi được cộng vào tong.',
  fix: 'Ép kiểu một thừa số trước khi nhân: tong += (long long)a * b.',
  sign: 'Nhân hai số int: ép kiểu trước khi nhân, dù biến nhận đã là long long.'
};

export const lesson = {
  id: 'tong-tien', title: 'Tổng tiền đơn hàng',
  statement: `<p>Một cửa hàng có n đơn hàng. Đơn thứ i mua a<sub>i</sub> món, mỗi món giá b<sub>i</sub> đồng. Hãy tính tổng tiền của tất cả các đơn.</p>
    <div class="io"><div><h2>Input</h2><p>Dòng 1: n.<br>n dòng sau: mỗi dòng gồm a<sub>i</sub> và b<sub>i</sub>.</p><pre>3
2 5
3 4
1 10</pre></div>
    <div><h2>Output</h2><p>Một số duy nhất: tổng tiền.</p><pre>32</pre></div></div>
    <p>Giới hạn: 1 ≤ n ≤ 1.000. Số lượng và đơn giá từ 1 đến 1.000.000. Thời gian: 3 giây.</p>`,
  problem: {
    makeTests, subtasks, sample: { stdin: '3\n2 5\n3 4\n1 10\n', want: '32' }, starter, solution,
    size: t => t.v.length,
    describe: t => t.v.length <= 3 ? `Các đơn ${t.v.map(([a, b]) => `${fmt(a)} × ${fmt(b)}`).join(', ')}` : `${fmt(t.v.length)} đơn, đơn đầu ${fmt(t.v[0][0])} × ${fmt(t.v[0][1])}`,
    revisit: { score: 70, gate: 3, text: 'Xem lại cửa 3: ép kiểu ở đâu' },
    overflowHint: 'Có một phép tính vượt quá sức chứa của kiểu int. Xem cả biến chứa tổng lẫn phép nhân: hai số int nhân nhau cho ra int.'
  },
  understand: {
    widget: fillIn, params: {
      intro: 'Cửa hàng có 3 đơn: 4 món giá 250, 3 món giá 1.000, 10 món giá 75. Tự tính rồi điền.',
      rows: [
        { label: 'Tiền đơn 1', answer: 1000, hint: 'Lấy 4 × 250.' }, { label: 'Tiền đơn 2', answer: 3000, hint: 'Lấy 3 × 1.000.' },
        { label: 'Tiền đơn 3', answer: 750, hint: 'Lấy 10 × 75.' }, { label: 'Tổng tiền', answer: 4750, hint: 'Cộng tiền của cả ba đơn.' }],
      end: 'Đúng cả bốn ô.'
    },
    after: 'Để ý: bạn vừa làm hai loại phép tính, nhân từng đơn rồi cộng dồn. Máy cũng vậy, và kết quả của mỗi phép tính đều cần một chỗ chứa đủ rộng.'
  },
  limits: {
    intro: 'Bài này chỉ cần một vòng lặp, nên thời gian không đáng lo. Thứ cần lo là độ lớn của số. Kéo cả ba thanh lên hết cỡ và xem số nào vượt int.',
    widget: intRuler, params: {
      vars: [{ key: 'n', label: 'Số đơn', max: N_MAX }, { key: 'a', label: 'Số lượng', max: V_MAX }, { key: 'b', label: 'Đơn giá', max: V_MAX }],
      rows: [{ label: 'Một đơn', value: v => v.a * v.b }, { label: 'Tổng', value: v => v.n * v.a * v.b }]
    },
    questions: [{ q: 'Tổng tiền lớn nhất có thể là bao nhiêu?', options: [
      ['1 tỷ', false, 'Đó mới là 1.000 đơn nhân với 1.000.000 món. Còn đơn giá nữa.'],
      ['1.000 tỷ', false, 'Đó là tiền của một đơn lớn nhất. Có tới 1.000 đơn như vậy.'],
      ['1 triệu tỷ', true, '1.000 × 1.000.000 × 1.000.000 = 10¹⁵, tức 1 triệu tỷ. int chỉ tới khoảng 2,1 tỷ, còn long long tới khoảng 9,2 tỷ tỷ.']
    ] }, { q: 'Những số nào không vừa int?', options: [
      ['Chỉ tổng tiền', false, 'Kéo số lượng và đơn giá lên hết cỡ rồi nhìn hàng "Một đơn".'],
      ['Tiền của một đơn và tổng tiền', true, 'Một đơn có thể tới 1.000 tỷ, đã vượt int từ trước khi cộng. Đây là chỗ hay bị bỏ sót nhất.'],
      ['Cả số lượng và đơn giá', false, 'Chúng không quá 1.000.000 nên vừa int.']
    ] }]
  },
  approach: {
    question: { q: 'a, b là int, tong là long long. Cách viết nào đúng với mọi test?', options: [
      ['tong += a * b;', false, 'C++ nhân xong mới cộng. int nhân int cho ra int, nên tích đã tràn trước khi tới tong. Cách này được 70 trên 100 điểm.'],
      ['tong += (long long)(a * b);', false, 'Ngoặc được tính trước, nên tích vẫn là int. Ép kiểu một số đã sai thì nó vẫn sai.'],
      ['tong += (long long)a * b;', true, 'a thành long long trước, b được đổi theo, và phép nhân làm bằng 64 bit.'],
      ['Đổi tong sang double, giữ nguyên a * b', false, 'Tích vẫn là int nên vẫn tràn. Ngoài ra cout in double lớn thành dạng 1e+15, chấm là sai.']
    ] },
    why: { title: 'Kiểu của phép tính, không phải kiểu của biến nhận', text: 'C++ chọn kiểu cho một phép nhân chỉ dựa vào hai thừa số. Cả hai là int thì tính bằng int, dù kết quả sắp được cất vào long long. Chỉ cần một thừa số là long long thì cả phép nhân làm bằng long long. Khi tràn, chương trình không dừng và không báo gì, nó chỉ cho ra một số sai.' },
    widget: castSteps, params: { a: '100000', b: '100000' }
  },
  tips: ['Cần một biến tổng kiểu long long, bắt đầu từ 0.', 'Trong vòng lặp, cộng thêm tiền của đơn thứ i. Nhớ a[i] và b[i] đều là int.', 'Viết (long long)a[i] * b[i], không đặt ngoặc quanh cả phép nhân.'],
  review: {
    level,
    question: { q: 'n là int và bằng 100.000. Dòng nào bị tràn?', options: [
      ['int s = n / 2 * 3;', false, 'Các bước là 50.000 rồi 150.000, đều vừa int.'],
      ['long long s = n * n;', true, 'n * n là int × int. Kết quả thật là 10 tỷ, đã tràn trước khi cất vào s.'],
      ['long long s = 1LL * n * n;', false, '1LL là số 1 kiểu long long. Phép nhân đầu tiên đã thành 64 bit, nên cả dãy đều an toàn.']
    ] }
  }
};
