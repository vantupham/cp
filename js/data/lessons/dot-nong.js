// C++ tối thiểu: biến, if, vòng lặp, vector. Đợt liên tiếp dài nhất.
import { list } from '../input.js';
import { rand } from '../random.js';
import { pickRun } from '../../widgets/pick-run.js';
import { fillIn } from '../../widgets/fill-in.js';
import { trace } from '../../widgets/trace.js';

const HOT = 35, N_MAX = 1000;
export function solve(a) { let dem = 0, best = 0; for (const x of a) { dem = x >= HOT ? dem + 1 : 0; best = Math.max(best, dem); } return best; }
const runs = a => a.filter((x, i) => x >= HOT && !(a[i - 1] >= HOT)).length, coolEnd = a => a[a.length - 1] < HOT;
const T = (sub, a) => ({ sub, a });
const block = (n, l, r) => Array.from({ length: n }, (_, i) => (i >= l && i <= r ? 35 + i % 7 : 20 + i % 15));
const small = a => a.length > 0 && a.length <= N_MAX;

const subtasks = [
  { points: 30, text: 'Chỉ có một đợt nóng, ngày cuối mát', ok: t => small(t.a) && runs(t.a) <= 1 && coolEnd(t.a) },
  { points: 30, text: 'Ngày cuối mát', ok: t => small(t.a) && coolEnd(t.a) },
  { points: 40, text: 'Không ràng buộc thêm', ok: t => small(t.a) }
];
const makeTests = () => [
  T(0, [30, 35, 36, 31, 33]), T(0, [30, 31]), T(0, [-5, 34, 0]), T(0, block(N_MAX, 100, 700)),
  T(1, [36, 35, 30, 37, 38, 39, 31]), T(1, [40, 20, 40, 20]), T(1, [...rand(21, N_MAX - 1, 30, 40), 20]), T(1, [...rand(22, N_MAX - 1, 34, 50), -10]),
  T(2, [30, 36, 37]), T(2, [35]), T(2, Array(N_MAX).fill(50)), T(2, [...rand(23, 900, 30, 40), ...Array(100).fill(36)])
].map(t => ({ ...t, stdin: `${t.a.length}\n${t.a.join(' ')}\n`, want: String(solve(t.a)) }));

const starter = `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> t(n);
    for (int i = 0; i < n; i++) cin >> t[i];

    // Viết phần của bạn ở đây


}
`;
const solution = starter.replace(/    \/\/ Viết[\s\S]*?\n\n\n/, `    int dem = 0, best = 0;
    for (int i = 0; i < n; i++) {
        if (t[i] >= 35) dem++;
        else dem = 0;
        best = max(best, dem);   // cập nhật ngay, không đợi đợt nóng kết thúc
    }
    cout << best << "\\n";
`);

const traceCode = `int dem = 0, best = 0;
for (int i = 0; i < n; i++) {
    if (t[i] >= 35) dem++;
    else dem = 0;
    best = max(best, dem);
}
cout << best;`;
const uniq = (...v) => [...new Set(v)].sort((x, y) => x - y);
function steps(a) {
  let dem = 0, best = 0; const out = [];
  a.forEach((x, i) => {
    const hot = x >= HOT, d = hot ? dem + 1 : 0;
    out.push({ lines: [2, 3], i, vars: { dem, best }, name: 'dem', value: d, choices: uniq(0, dem, dem + 1), why: hot ? `${x} đạt từ 35 nên đợt nóng dài thêm một ngày.` : `${x} dưới 35 nên đợt nóng đứt, đếm lại từ 0.` });
    dem = d; const b = Math.max(best, dem);
    out.push({ lines: [4], i, vars: { dem, best }, name: 'best', value: b, choices: uniq(best, dem, best + 1), why: b > best ? 'Đợt đang đếm vừa dài hơn mọi đợt trước.' : 'Đợt đang đếm chưa dài hơn kỷ lục, nên best giữ nguyên.' });
    best = b;
  });
  return out;
}

const level = {
  id: 'quen-cuoi-day', title: 'Quên đợt cuối', tag: 'Vòng lặp',
  task: 'Một bạn cùng lớp chỉ cập nhật best khi đợt nóng kết thúc. Tìm một dãy nhiệt độ làm code của bạn ấy sai.',
  rules: '1 đến 10 ngày, nhiệt độ từ −10 đến 50. Ngày nóng là từ 35 độ trở lên',
  fields: [{ key: 'a', label: 'Nhiệt độ từng ngày', value: '36 37 30' }],
  parse: f => { const a = list(f.a, { max: 10, lo: -10, hi: 50 }); return typeof a === 'string' ? { error: a } : { a }; },
  wrong: ({ a }) => { let dem = 0, best = 0; for (const x of a) if (x >= HOT) dem++; else { best = Math.max(best, dem); dem = 0; } return best; },
  right: ({ a }) => solve(a),
  stdin: ({ a }) => `${a.length}\n${a.join(' ')}\n`, size: ({ a }) => a.length, unit: 'ngày', par: 1,
  cpp: `int n;
cin >> n;
int dem = 0, best = 0;
for (int i = 0; i < n; i++) {
    int x;
    cin >> x;
    if (x >= 35) dem++;
    else {
        best = max(best, dem);
        dem = 0;
    }
}
cout << best;`,
  hints: ['best chỉ đổi khi nào? Nhìn xem dòng đó nằm trong nhánh nào.', 'Nếu sau đợt nóng không còn ngày mát nào thì sao?', 'Thử một dãy kết thúc bằng ngày nóng.'],
  why: 'best chỉ được cập nhật khi gặp một ngày mát. Đợt nóng kéo tới ngày cuối thì không có ngày mát nào báo kết thúc, nên bị bỏ quên.',
  fix: 'Cập nhật best trong mỗi vòng lặp, hoặc cập nhật thêm một lần sau vòng lặp.',
  sign: 'Đếm đợt liên tiếp: luôn thử dãy mà đợt dài nhất nằm ở cuối.'
};

export const lesson = {
  id: 'dot-nong', title: 'Đợt nóng dài nhất', reference: 'python',
  statement: `<p>Một ngày được gọi là nóng nếu nhiệt độ từ 35 độ trở lên. Cho nhiệt độ của n ngày liên tiếp. Hỏi đợt nóng dài nhất kéo dài bao nhiêu ngày liền nhau?</p>
    <div class="io"><div><h2>Input</h2><p>Dòng 1: n.<br>Dòng 2: nhiệt độ của n ngày.</p><pre>7
36 35 30 37 38 39 31</pre></div>
    <div><h2>Output</h2><p>Số ngày của đợt nóng dài nhất. In 0 nếu không có ngày nóng nào.</p><pre>3</pre></div></div>
    <p>Giới hạn: 1 ≤ n ≤ 1.000. Nhiệt độ là số nguyên từ −10 đến 50. Thời gian: 3 giây.</p>`,
  problem: {
    makeTests, subtasks, sample: { stdin: '7\n36 35 30 37 38 39 31\n', want: '3' }, starter, solution, size: t => t.a.length,
    describe: t => t.a.length <= 10 ? `Dãy ${t.a.join(', ')}` : `Dãy ${t.a.length === 1000 ? '1.000' : t.a.length} ngày`
  },
  understand: {
    widget: pickRun, params: { values: [33, 36, 37, 31, 35, 38, 36, 34, 37, 37], ok: x => x >= HOT, unit: 'độ', intro: 'Đây là nhiệt độ của 10 ngày. Bấm vào ngày đầu rồi ngày cuối của đợt nóng dài nhất.' },
    after: 'Để ý hai điều: 35 độ cũng tính là nóng, và chỉ một ngày mát là phải đếm lại từ đầu.'
  },
  limits: {
    intro: 'n chỉ tới 1.000 nên thời gian không đáng lo. Thứ hay làm mất điểm ở bài này là những dãy đặc biệt.',
    widget: fillIn, params: {
      intro: 'Tự tìm đáp án cho bốn dãy sau. Khi viết code xong, hãy thử lại chính bốn dãy này.',
      rows: [
        { label: '36 36 36', answer: 3, hint: 'Cả ba ngày đều nóng.' }, { label: '30 31', answer: 0, hint: 'Không có ngày nào từ 35 độ.' },
        { label: '30 36 37', answer: 2, hint: 'Đợt nóng kéo tới ngày cuối vẫn tính.' }, { label: '35', answer: 1, hint: 'Đúng 35 độ cũng là nóng.' }],
      end: 'Đúng cả bốn dãy.'
    },
    questions: [{ q: 'Dùng int và một vòng lặp có đủ cho bài này không?', options: [
      ['Đủ', true, 'Đáp án không quá 1.000, và một vòng lặp chỉ cần 1.000 bước.'],
      ['Không, một vòng lặp quá chậm', false, 'Một vòng lặp qua 1.000 ngày là 1.000 bước. Máy làm được khoảng 100 triệu bước mỗi giây.'],
      ['Không, cần long long', false, 'Đáp án là số ngày, không quá 1.000. int chứa được tới khoảng 2 tỷ.']
    ] }, { q: 'Code của một bạn in 0 với dãy 30 36 37. Nhiều khả năng bạn ấy quên điều gì?', options: [
      ['Quên rằng đúng 35 độ cũng là nóng', false, 'Dãy này không có ngày nào đúng 35 độ.'],
      ['Quên đợt nóng kéo tới ngày cuối', true, 'Không có ngày mát nào đứng sau để báo đợt nóng đã kết thúc. Trường hợp này đáng 40 trên 100 điểm.'],
      ['Quên đọc n', false, 'Nếu đọc sai input thì mọi dãy đều sai, không riêng dãy này.']
    ] }]
  },
  approach: {
    question: { q: 'dem là số ngày nóng liền nhau tính tới hôm nay. Gặp một ngày mát thì làm gì với dem?', options: [
      ['Giữ nguyên', false, 'Khi đó dem đếm mọi ngày nóng, kể cả khi chúng không liền nhau. Cách này được 30 trên 100 điểm.'],
      ['Giảm đi 1', false, 'Một ngày mát làm đứt hẳn đợt nóng, không phải chỉ ngắn đi một ngày.'],
      ['Đặt lại về 0', true, 'Đợt nóng đã đứt. Ngày nóng tiếp theo sẽ bắt đầu một đợt mới.']
    ] },
    why: { title: 'Hai biến, hai câu hỏi', text: 'dem trả lời "đợt đang diễn ra dài mấy ngày?", còn best trả lời "đợt dài nhất từ trước tới giờ là mấy ngày?". Mỗi ngày cập nhật dem trước, rồi so ngay với best. Làm vậy thì không cần biết đợt nóng kết thúc lúc nào.' },
    widget: trace, params: {
      code: traceCode, label: 'Nhiệt độ từng ngày', value: '36 30 35 38', steps,
      parse: s => list(s, { max: 8, lo: -10, hi: 50 }), end: a => `Xong. Đợt nóng dài nhất là ${solve(a)} ngày.`
    }
  },
  tips: ['Cần hai biến int bắt đầu từ 0: dem và best.', 'Trong vòng lặp: nếu t[i] >= 35 thì tăng dem, ngược lại đặt dem = 0.', 'Vẫn trong vòng lặp, sau if và else: best = max(best, dem). Hết vòng lặp mới in best.'],
  review: {
    level,
    question: { q: 'Bài nào giải được bằng đúng cách này: một biến đếm, một biến giữ kỷ lục?', options: [
      ['Tìm đoạn dài nhất gồm các số bằng nhau đứng liền nhau', true, 'Giống số đứng trước thì tăng dem, khác thì đặt lại về 1.'],
      ['Đếm xem dãy có bao nhiêu giá trị khác nhau', false, 'Các số bằng nhau có thể nằm cách xa nhau, nên đếm liên tiếp không đủ.'],
      ['Tính tổng cả dãy', false, 'Chỉ cần một biến cộng dồn, không có đợt nào để đếm lại.']
    ] }
  }
};
