// Bốn bài luyện vét cạn: bộ ba, tập con bằng bit, thứ tự bằng next_permutation, và vét theo thời gian.
import { fmt } from '../../dom.js';
import { rand } from '../random.js';
import { khung, mau, tests, io } from '../practice.js';

const day = a => `${a.length}\n${a.join(' ')}\n`, D = (sub, a) => ({ sub, a, doc: day(a) }), ta = a => (a.length <= 8 ? a.join(', ') : `${fmt(a.length)} số`);
const docDay = '    int n;\n    cin >> n;\n    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n';
// Hai bài có sẵn vòng lặp vét cạn, học sinh viết phần bên trong.
const TRONG = '        // Viết phần của bạn ở đây\n\n';
const khungVong = than => `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n${than}}\n`, dien = (s, code) => s.replace(TRONG, () => code + '\n');

// 1. Ba que. Dãy được xếp lại rồi đếm bằng hai con trỏ, để sinh đáp án nhanh.
const tang = a => a.every((x, i) => i === 0 || a[i - 1] <= x);
const demTG = ({ a }) => { const b = [...a].sort((x, y) => x - y); let r = 0; for (let k = 2; k < b.length; k++) for (let i = 0, j = k - 1; i < j;) if (b[i] + b[j] > b[k]) { r += j - i; j--; } else i++; return r; };
const okQue = t => t.a.length >= 3 && t.a.length <= 500 && t.a.every(x => x >= 1 && x <= 1000);
const khungQue = khung(docDay);

// 2. Chia kẹo
const lechNhat = ({ a }) => { const t = a.reduce((x, y) => x + y); let b = t; for (let m = 0; m < 1 << a.length; m++) { let p = 0; for (let i = 0; i < a.length; i++) if (m >> i & 1) p += a[i]; b = Math.min(b, Math.abs(t - 2 * p)); } return b; };
const okKeo = k => t => t.a.length >= 1 && t.a.length <= k && t.a.every(x => x >= 1 && x <= 1000);
const khungKeo = khungVong(`${docDay}
    int best = INT_MAX;
    // Mỗi m là một cách chia. (m >> i & 1) bằng 1 nghĩa là gói i nằm ở phần thứ nhất.
    for (int m = 0; m < (1 << n); m++) {
${TRONG}    }
    cout << best << "\\n";
`);

// 3. Thăm bạn
const V = (sub, v) => ({ sub, v, doc: `${v.length}\n${v.map(p => p.join(' ')).join('\n')}\n` });
const xa = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]);
const nganNhat = ({ v }) => { let best = Infinity; const go = (cur, con, s) => { if (s >= best) return; if (!con.length) { best = s; return; } con.forEach((p, i) => go(p, con.filter((_, j) => j !== i), s + xa(cur, p))); }; go([0, 0], v, 0); return best; };
const okBan = k => t => t.v.length >= 1 && t.v.length <= k && t.v.flat().every(x => Math.abs(x) <= 100);
const nha = (seed, n) => { const r = rand(seed, 2 * n, -100, 100); return Array.from({ length: n }, (_, i) => [r[2 * i], r[2 * i + 1]]); };
const khungBan = khungVong(`    int n;
    cin >> n;
    vector<int> x(n), y(n);
    for (int i = 0; i < n; i++) cin >> x[i] >> y[i];

    vector<int> p(n);                       // thứ tự thăm: bạn p[0], rồi p[1], ...
    for (int i = 0; i < n; i++) p[i] = i;   // bắt đầu từ thứ tự nhỏ nhất: 0, 1, 2, ...
    int best = INT_MAX;
    do {
${TRONG}    } while (next_permutation(p.begin(), p.end()));   // sang thứ tự kế tiếp
    cout << best << "\\n";
`);

// 4. Hai ngọn đèn
const L = (sub, a, x, b, y) => ({ sub, a, x, b, y, doc: `${a} ${x}\n${b} ${y}\n` });
const cungSang = ({ a, x, b, y }) => { for (let k = 0; k < b; k++) if ((x + k * a) % b === y) return x + k * a; return -1; };
const okDen = k => t => t.a >= 1 && t.a <= k && t.b >= 1 && t.b <= k && t.x >= 0 && t.x < t.a && t.y >= 0 && t.y < t.b;
const khungDen = khung('    long long a, x, b, y;\n    cin >> a >> x >> b >> y;\n');

export const practices = {
  'tam-giac': {
    id: 'tam-giac', title: 'Ba que thành tam giác', reference: 'python',
    statement: `<p>Có n que gỗ. Có bao nhiêu cách chọn ba que để ghép thành một tam giác? Ba que ghép được khi tổng độ dài hai que bất kỳ luôn lớn hơn que còn lại. Hai que cùng độ dài vẫn là hai que khác nhau.</p>
    ${io('Dòng 1: n.<br>Dòng 2: độ dài của n que.', 'Số cách chọn ba que.', '4\n5 3 2 4', '3')}
    <p>Giới hạn: 3 ≤ n ≤ 500. Mỗi que dài từ 1 đến 1.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'Viết ba vòng lặp i, j, k, vòng nào cũng chạy từ 0 tới n - 1, và bỏ qua khi có hai chỉ số bằng nhau. Mỗi bộ ba que được đếm mấy lần?', options: [
      ['1 lần', false, 'Ba que 0, 1, 2 xuất hiện khi (i, j, k) là (0, 1, 2), nhưng cũng là (1, 0, 2), (2, 1, 0) và các thứ tự khác.'],
      ['3 lần', false, 'Hãy liệt kê đủ: que đầu có 3 cách chọn, que thứ hai còn 2 cách, que cuối còn 1 cách.'],
      ['6 lần', true, 'Ba que có 3 × 2 × 1 = 6 thứ tự. Muốn đếm đúng một lần, bắt buộc i < j < k.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'Độ dài các que đã xếp tăng dần', ok: t => okQue(t) && tang(t.a) }, { points: 60, text: 'Không ràng buộc thêm', ok: okQue }],
      makeTests: tests(() => [D(0, [2, 3, 4, 5]), D(0, [1, 2, 3]), D(0, [7, 7, 7]), D(0, rand(101, 500, 1, 1000).sort((a, b) => a - b)), D(1, [5, 3, 2, 4]), D(1, [9, 2, 3]), D(1, [2, 9, 3]), D(1, rand(102, 500, 1, 1000)), D(1, rand(103, 499, 1, 30))], demTG),
      sample: { stdin: '4\n5 3 2 4\n', want: '3' }, starter: khungQue, size: t => t.a.length, describe: t => `Các que ${ta(t.a)}`,
      solution: mau(khungQue, '    int dem = 0;\n    for (int i = 0; i < n; i++)\n        for (int j = i + 1; j < n; j++)\n            for (int k = j + 1; k < n; k++)\n                if (a[i] + a[j] > a[k] && a[j] + a[k] > a[i] && a[k] + a[i] > a[j]) dem++;\n    cout << dem << "\\n";')
    },
    tips: ['Ba vòng lặp, mỗi vòng bắt đầu ngay sau vòng ngoài nó: i < j < k.', 'Các que không được xếp sẵn, nên que dài nhất có thể ở bất kỳ vị trí nào.', 'Kiểm tra đủ ba điều kiện: a[i] + a[j] > a[k], a[j] + a[k] > a[i], a[k] + a[i] > a[j].'],
    after: 'Có thể xếp dãy tăng dần trước. Khi đó que dài nhất luôn là a[k], và chỉ cần một điều kiện.'
  },
  'chia-keo': {
    id: 'chia-keo', title: 'Chia kẹo', reference: 'python',
    statement: `<p>Có n gói kẹo, không được bóc ra. Chia các gói cho hai bạn sao cho chênh lệch số kẹo nhỏ nhất. In ra chênh lệch đó.</p>
    ${io('Dòng 1: n.<br>Dòng 2: số kẹo của từng gói.', 'Chênh lệch nhỏ nhất.', '3\n4 7 2', '1')}
    <p>Giới hạn: 1 ≤ n ≤ 20. Mỗi gói có từ 1 đến 1.000 viên. Thời gian: 3 giây.</p>
    <p>Khung code đã có sẵn vòng lặp đi qua mọi cách chia. Bạn viết phần xử lý một cách chia.</p>`,
    predict: { q: 'Có 20 gói, mỗi gói thuộc về một trong hai bạn. Có bao nhiêu cách chia?', options: [
      ['40', false, 'Các lựa chọn phải nhân với nhau, không phải cộng.'],
      ['400', false, '20 × 20 là số cặp. Ở đây mỗi gói có 2 lựa chọn, và có 20 gói.'],
      ['Khoảng 1 triệu', true, '2 × 2 × … × 2, tất cả 20 lần, là 1.048.576. Mỗi số m từ 0 tới 2²⁰ - 1, viết ở dạng nhị phân, chính là một cách chia.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'n ≤ 4', ok: okKeo(4) }, { points: 60, text: 'n ≤ 20', ok: okKeo(20) }],
      makeTests: tests(() => [D(0, [4, 7, 2]), D(0, [9]), D(0, [5, 5]), D(0, [8, 7, 6, 5]), D(1, [3, 3, 2, 2, 2]), D(1, rand(104, 20, 1, 1000)), D(1, [1000, ...Array(19).fill(1)]), D(1, [...rand(105, 19, 1, 25).map(x => x * 40), 7])], lechNhat),
      sample: { stdin: '3\n4 7 2\n', want: '1' }, starter: khungKeo, size: t => t.a.length, describe: t => `Các gói ${ta(t.a)}`,
      solution: dien(khungKeo, '        int p = 0, q = 0;\n        for (int i = 0; i < n; i++)\n            if (m >> i & 1) p += a[i];\n            else q += a[i];\n        best = min(best, abs(p - q));')
    },
    tips: ['Bên trong vòng lặp, m là một cách chia cụ thể. Cần tính tổng kẹo của từng phần.', 'Duyệt i từ 0 tới n - 1. Nếu (m >> i & 1) thì cộng a[i] vào phần thứ nhất, ngược lại cộng vào phần thứ hai.', 'Khai báo p và q bên trong vòng lặp để mỗi cách chia bắt đầu lại từ 0. Cuối cùng: best = min(best, abs(p - q));'],
    after: 'Mỗi phần tử có hai lựa chọn "lấy" hoặc "không lấy" thì có 2ⁿ trường hợp. Thấy n ≤ 20 trong đề, hãy nghĩ tới cách này.'
  },
  'tham-ban': {
    id: 'tham-ban', title: 'Đường đi thăm bạn', reference: 'python',
    statement: `<p>Bạn đang ở trường, tại điểm (0, 0). Có n người bạn, nhà người thứ i ở điểm (x, y). Đường phố chỉ đi ngang hoặc dọc, nên từ (a, b) tới (c, d) dài |a − c| + |b − d|. Bạn muốn ghé thăm tất cả, theo thứ tự nào cũng được, và không cần quay lại trường. Quãng đường ngắn nhất là bao nhiêu?</p>
    ${io('Dòng 1: n.<br>n dòng tiếp theo, mỗi dòng gồm x và y.', 'Quãng đường ngắn nhất.', '3\n1 0\n-2 0\n5 0', '9')}
    <p>Giới hạn: 1 ≤ n ≤ 9. Tọa độ từ −100 đến 100. Thời gian: 3 giây.</p>
    <p>Khung code đã có sẵn vòng lặp đi qua mọi thứ tự thăm. Bạn viết phần xử lý một thứ tự.</p>`,
    predict: { q: 'Với ví dụ trên, luôn đi tới nhà gần nhất còn lại thì tổng quãng đường là bao nhiêu?', options: [
      ['9, cũng là đáp án', false, 'Từ 0, nhà gần nhất là 1. Từ 1, nhà -2 cách 3, nhà 5 cách 4. Tính tiếp xem.'],
      ['11, dài hơn đáp án', true, '0 → 1 → -2 → 5 dài 1 + 3 + 7 = 11. Đi 0 → -2 → 1 → 5 chỉ dài 9. Đi tới nhà gần nhất trước không chắc là tốt nhất.'],
      ['7', false, 'Phải thăm cả hai phía của trường, nên không thể ngắn như vậy.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'n ≤ 2', ok: okBan(2) }, { points: 60, text: 'n ≤ 9', ok: okBan(9) }],
      makeTests: tests(() => [V(0, [[3, 4]]), V(0, [[-1, 0], [2, 0]]), V(0, [[50, 50], [-3, 7]]), V(0, [[0, 0]]), V(1, [[1, 0], [-2, 0], [5, 0]]), V(1, nha(106, 9)), V(1, nha(107, 9)), V(1, nha(108, 8))], nganNhat),
      sample: { stdin: '3\n1 0\n-2 0\n5 0\n', want: '9' }, starter: khungBan, size: t => t.v.length,
      describe: t => t.v.length <= 3 ? `Các nhà ${t.v.map(p => `(${p.join(', ')})`).join(', ')}` : `${t.v.length} người bạn`,
      solution: dien(khungBan, '        int dai = abs(x[p[0]]) + abs(y[p[0]]);        // từ trường tới nhà đầu tiên\n        for (int i = 1; i < n; i++)\n            dai += abs(x[p[i]] - x[p[i - 1]]) + abs(y[p[i]] - y[p[i - 1]]);\n        best = min(best, dai);')
    },
    tips: ['Bên trong vòng lặp, p là một thứ tự cụ thể: thăm bạn p[0], rồi p[1], và tiếp tục. Cần tính tổng quãng đường của thứ tự đó.', 'Đoạn đầu tiên đi từ trường (0, 0) tới nhà bạn p[0]. Đừng quên đoạn này.', 'Với i từ 1, cộng khoảng cách giữa nhà p[i - 1] và nhà p[i]. Tọa độ nhà p[i] là x[p[i]], y[p[i]].'],
    after: 'next_permutation chỉ đi tiếp tới các thứ tự lớn hơn. Nếu không bắt đầu từ thứ tự nhỏ nhất, code sẽ bỏ sót mà không báo gì.'
  },
  'hai-den': {
    id: 'hai-den', title: 'Hai ngọn đèn', reference: 'python',
    statement: `<p>Đèn thứ nhất chớp lần đầu ở giây x, sau đó cứ a giây chớp một lần. Đèn thứ hai chớp lần đầu ở giây y, sau đó cứ b giây chớp một lần. Giây nào sớm nhất cả hai đèn cùng chớp? In −1 nếu không bao giờ.</p>
    ${io('Dòng 1: a và x.<br>Dòng 2: b và y.', 'Giây sớm nhất hai đèn cùng chớp, hoặc −1.', '5 2\n7 3', '17')}
    <p>Giới hạn: 1 ≤ a, b ≤ 1.000.000, 0 ≤ x &lt; a, 0 ≤ y &lt; b. Thời gian: 3 giây.</p>`,
    predict: { q: 'a = 4, x = 0 và b = 6, y = 1. Vòng lặp chạy tới khi hai đèn cùng chớp thì sao?', options: [
      ['Dừng ở giây 13', false, 'Đèn hai chớp ở giây 13, nhưng đèn một chỉ chớp ở các giây chia hết cho 4.'],
      ['Không bao giờ dừng', true, 'Đèn một chỉ chớp ở giây chẵn, đèn hai chỉ chớp ở giây lẻ. Vét cạn phải biết lúc nào thì chắc chắn không còn gì để thử.'],
      ['Tự in ra -1', false, 'Không có lệnh nào làm việc đó. Bạn phải tự viết điều kiện dừng.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'a, b ≤ 1.000', ok: okDen(1000) }, { points: 60, text: 'a, b ≤ 1.000.000', ok: okDen(1e6) }],
      makeTests: tests(() => [L(0, 5, 2, 7, 3), L(0, 4, 0, 6, 1), L(0, 1, 0, 1, 0), L(0, 1000, 999, 999, 0), L(0, 6, 5, 4, 3), L(1, 1000000, 0, 999998, 1), L(1, 1000000, 999999, 999999, 1), L(1, 999983, 5, 999979, 999978), L(1, 1000000, 1, 1, 0)], cungSang),
      sample: { stdin: '5 2\n7 3\n', want: '17' }, starter: khungDen, describe: t => `a = ${fmt(t.a)}, x = ${fmt(t.x)}, b = ${fmt(t.b)}, y = ${fmt(t.y)}`,
      slowHint: 'Nếu bạn thử từng giây, hãy nhảy thẳng tới các giây đèn thứ nhất chớp. Nếu vòng lặp không có điểm dừng, hãy nghĩ xem sau bao nhiêu lần chớp thì mọi thứ lặp lại.',
      solution: mau(khungDen, '    // Sau b lần chớp của đèn thứ nhất, phần dư khi chia cho b lặp lại.\n    for (long long k = 0; k < b; k++) {\n        long long t = x + k * a;        // chỉ xét giây đèn thứ nhất chớp\n        if (t % b == y) {\n            cout << t << "\\n";\n            return 0;\n        }\n    }\n    cout << -1 << "\\n";')
    },
    tips: ['Không cần thử từng giây. Chỉ xét những giây đèn thứ nhất chớp: x, x + a, x + 2a, …', 'Đèn thứ hai chớp ở giây t khi t % b == y. Ở đây y < b, và nếu t % b == y thì t không nhỏ hơn y.', 'Chỉ cần thử b giá trị đầu tiên của t. Sau đó phần dư t % b lặp lại từ đầu, nên có thể dừng và in -1.'],
    after: 'Vét cạn cần ba điều: bắt đầu từ đâu, nhảy bao xa, và khi nào chắc chắn dừng được. Thiếu điều thứ ba thì code có thể chạy mãi.'
  }
};
