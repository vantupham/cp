// Bốn bài luyện sắp xếp: viết hàm so sánh, xếp rồi trượt, số đứng giữa, gộp các khoảng.
import { fmt } from '../../dom.js';
import { rand } from '../random.js';
import { khung, mau, tests, io } from '../practice.js';

const N = 200000, docDay = '    vector<int> a(n);\n    for (int i = 0; i < n; i++) cin >> a[i];\n';
const ta = a => (a.length <= 8 ? a.join(', ') : `${fmt(a.length)} số`);

// 1. Bảng xếp hạng. Hàm so sánh có sẵn khung, học sinh viết điều kiện.
const B = (sub, v) => ({ sub, v, doc: `${v.length}\n${v.map(x => x.join(' ')).join('\n')}\n` });
const xepHang = ({ v }) => [...v].sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1)).map(x => x[0]).join('\n');
const VAN = ['An', 'Binh', 'Chi', 'Dung', 'Giang', 'Ha', 'Khoa', 'Lan', 'Minh', 'Nam'];
/** n tên khác nhau. Xếp ngược từ điển, để cách nào giữ nguyên thứ tự ban đầu khi bằng điểm cũng bị lộ. */
const ten = n => Array.from({ length: n }, (_, i) => [...String(i + 100)].map((c, k) => (k ? VAN[c].toLowerCase() : VAN[c])).join('')).sort().reverse();
const lop = (seed, n, m) => { const r = rand(seed, n, 0, m); return ten(n).map((t, i) => [t, r[i]]); };
const okBang = khac => t => t.v.length >= 1 && t.v.length <= 900 && t.v.every(([s, d]) => /^[A-Z][a-z]{0,14}$/.test(s) && d >= 0 && d <= 1000) && new Set(t.v.map(x => x[0])).size === t.v.length && (!khac || new Set(t.v.map(x => x[1])).size === t.v.length);
const TRONG = '        // Viết phần của bạn ở đây\n        return false;\n';
const khungBang = `#include <bits/stdc++.h>
using namespace std;

struct Ban { string ten; int diem; };

int main() {
    int n;
    cin >> n;
    vector<Ban> v(n);
    for (int i = 0; i < n; i++) cin >> v[i].ten >> v[i].diem;

    // Hàm so sánh: trả về true nếu bạn a phải đứng trước bạn b
    sort(v.begin(), v.end(), [](const Ban &a, const Ban &b) {
${TRONG}    });
    for (int i = 0; i < n; i++) cout << v[i].ten << "\\n";
}
`;

// 2. Chọn đội
const C = (sub, k, a) => ({ sub, k, a, doc: `${a.length} ${k}\n${a.join(' ')}\n` });
const doiDeu = ({ k, a }) => { const b = [...a].sort((x, y) => x - y); let r = Infinity; for (let i = k - 1; i < b.length; i++) r = Math.min(r, b[i] - b[i - k + 1]); return r; };
const okDoi = n => t => t.a.length <= n && t.k >= 1 && t.k <= t.a.length && t.a.every(x => x >= 1 && x <= 2000000);
const khungDoi = khung('    int n, k;\n    cin >> n >> k;\n' + docDay);

// 3. Điểm hẹn. Tổng lớn nhất là 2 × 10^14, vẫn nhỏ hơn 2^53.
const H = (sub, a) => ({ sub, a, doc: `${a.length}\n${a.join(' ')}\n` });
const diemHen = ({ a }) => { const b = [...a].sort((x, y) => x - y), m = b[b.length >> 1]; return b.reduce((s, x) => s + Math.abs(x - m), 0); };
const okHen = (n, m) => t => t.a.length >= 1 && t.a.length <= n && t.a.every(x => Math.abs(x) <= m);
const khungHen = khung('    int n;\n    cin >> n;\n' + docDay);

// 4. Phòng học
const P = (sub, v) => ({ sub, v, doc: `${v.length}\n${v.map(x => x.join(' ')).join('\n')}\n` });
const sangDen = ({ v }) => { let r = 0, het = -1; for (const [s, e] of [...v].sort((a, b) => a[0] - b[0])) { if (e > het) { r += e - Math.max(s, het); het = e; } } return r; };
const roi = v => { const b = [...v].sort((x, y) => x[0] - y[0] || x[1] - y[1]); return b.every((x, i) => i === 0 || (x[0] > b[i - 1][0] && x[1] > b[i - 1][1])); };
const okPhong = (n, m, le) => t => t.v.length >= 1 && t.v.length <= n && t.v.every(([s, e]) => s >= 0 && s < e && e <= m) && (!le || roi(t.v));
const khoang = (seed, n, m, d) => { const s = rand(seed, n, 0, m - d), l = rand(seed + 1, n, 1, d); return s.map((x, i) => [x, x + l[i]]); };
const noiTiep = (n, buoc) => Array.from({ length: n }, (_, i) => (i * 7919) % n).map(i => [i * buoc, i * buoc + (i % 3 ? buoc + 5 : buoc - 5)]); // i * 7919 % n đảo thứ tự
const khungPhong = khung('    int n;\n    cin >> n;\n    vector<pair<int,int>> v(n);          // v[i].first là giờ bắt đầu, v[i].second là giờ kết thúc\n    for (int i = 0; i < n; i++) cin >> v[i].first >> v[i].second;\n');

export const practices = {
  'bang-xep-hang': {
    id: 'bang-xep-hang', title: 'Bảng xếp hạng', reference: 'python',
    statement: `<p>Cho tên và điểm của n bạn. In tên các bạn theo điểm từ cao xuống thấp. Hai bạn bằng điểm thì bạn có tên đứng trước trong từ điển được in trước.</p>
    ${io('Dòng 1: n.<br>n dòng tiếp theo, mỗi dòng gồm tên và điểm.', 'n dòng, mỗi dòng một tên.', '4\nLan 8\nMinh 9\nChi 8\nNam 5', 'Minh\nChi\nLan\nNam')}
    <p>Giới hạn: 1 ≤ n ≤ 900. Tên không dấu, không có dấu cách, chữ đầu viết hoa, không có hai tên giống nhau. Điểm từ 0 đến 1.000.</p>
    <p>Khung code đã có sẵn lệnh sort và một hàm so sánh. Hàm nhận hai bạn a và b, trả lời câu hỏi: a có phải đứng trước b không? Bạn viết phần trả lời đó.</p>`,
    predict: { q: 'Hàm so sánh chỉ có một dòng: return a.diem > b.diem; Lan và Chi cùng được 8 điểm. Ai được in trước?', options: [
      ['Chi, vì đứng trước trong từ điển', false, 'Hàm so sánh không hề nhắc tới tên, nên sort không biết phải xét tên.'],
      ['Lan, vì được đọc vào trước', false, 'Với ít bạn thì thường là vậy, nhưng sort không hứa giữ thứ tự ban đầu của các phần tử bằng nhau.'],
      ['Không chắc, sort xếp thế nào cũng được', true, 'Với hàm này, hai bạn cùng điểm được coi là ngang nhau. Muốn chắc chắn thì phải viết rõ: bằng điểm thì so tên.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'Không có hai bạn bằng điểm', ok: okBang(true) }, { points: 60, text: 'Có thể có bạn bằng điểm', ok: okBang(false) }],
      makeTests: tests(() => [B(0, [['Lan', 7], ['Minh', 9], ['Chi', 8]]), B(0, [['An', 0]]), B(0, ten(900).map((t, i) => [t, (i * 79) % 1001])), B(1, [['Lan', 8], ['Minh', 9], ['Chi', 8], ['Nam', 5]]), B(1, [['Ha', 5], ['Dung', 5], ['An', 5]]), B(1, [['An', 5], ['Anh', 5]]), B(1, lop(310, 900, 10)), B(1, lop(311, 900, 1000))], xepHang),
      sample: { stdin: '4\nLan 8\nMinh 9\nChi 8\nNam 5\n', want: 'Minh\nChi\nLan\nNam' }, starter: khungBang,
      describe: t => (t.v.length <= 5 ? `Các bạn ${t.v.map(x => x.join(' ')).join(', ')}` : `${fmt(t.v.length)} bạn`),
      solution: khungBang.replace(TRONG, () => '        if (a.diem != b.diem) return a.diem > b.diem;   // khác điểm: cao hơn đứng trước\n        return a.ten < b.ten;                           // bằng điểm: so tên\n')
    },
    tips: ['Chia làm hai trường hợp: hai bạn khác điểm, và hai bạn bằng điểm.', 'Khác điểm: if (a.diem != b.diem) return a.diem > b.diem; Dấu > nghĩa là điểm cao đứng trước.', 'Bằng điểm: return a.ten < b.ten; Hai string so với nhau bằng dấu < theo thứ tự từ điển.'],
    after: 'Hàm so sánh không được trả về true khi hai phần tử ngang nhau. Dùng >= hoặc <= ở đây có thể làm sort chạy sai hoặc dừng giữa chừng.'
  },
  'chon-doi': {
    id: 'chon-doi', title: 'Chọn đội đều nhau', reference: 'python',
    statement: `<p>Có n bạn, cần chọn ra đúng k bạn vào đội diễu hành. Đội càng đều càng đẹp: chênh lệch giữa bạn cao nhất và bạn thấp nhất trong đội phải nhỏ nhất. In ra chênh lệch đó.</p>
    ${io('Dòng 1: n và k.<br>Dòng 2: chiều cao của n bạn, tính bằng micromet.', 'Chênh lệch nhỏ nhất.', '5 3\n170 150 161 160 162', '2')}
    <p>Giới hạn: 1 ≤ k ≤ n ≤ 200.000. Mỗi chiều cao từ 1 đến 2.000.000. Thời gian: 3 giây.</p>`,
    predict: { q: 'Xếp các bạn từ thấp tới cao. Đội đều nhất gồm những bạn nào?', options: [
      ['k bạn đầu tiên', false, 'Với ví dụ trên, ba bạn thấp nhất là 150, 160, 161, lệch 11. Có đội khác đều hơn nhiều.'],
      ['k bạn đứng liền nhau, ở một chỗ nào đó', true, 'Giữ nguyên bạn thấp nhất và bạn cao nhất của đội, thay những bạn còn lại bằng các bạn đứng giữa họ thì đội không kém đều đi. Vậy chỉ cần xét các đoạn liền nhau.'],
      ['k bạn ở chính giữa', false, 'Không chắc. Đoạn đều nhất có thể nằm ở đầu hoặc cuối hàng.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'n ≤ 1.000', ok: okDoi(1000) }, { points: 60, text: 'n ≤ 200.000', ok: okDoi(N) }],
      makeTests: tests(() => [C(0, 3, [170, 150, 161, 160, 162]), C(0, 1, [5]), C(0, 4, [9, 1, 5, 3]), C(0, 2, [1, 2, 50, 99, 99]), C(0, 300, rand(312, 1000, 1, 2000000)), C(1, 100000, rand(313, N, 1, 2000000)), C(1, 2, rand(314, N, 1, 2000000)), C(1, N, rand(315, N, 1, 2000000)), C(1, 1, rand(316, N, 1, 2000000))], doiDeu),
      sample: { stdin: '5 3\n170 150 161 160 162\n', want: '2' }, starter: khungDoi, size: t => t.a.length, describe: t => `k = ${fmt(t.k)}, chiều cao ${ta(t.a)}`,
      slowHint: 'Dãy đã xếp thì bạn thấp nhất và cao nhất của một đoạn nằm ngay ở hai đầu đoạn, không cần duyệt cả đoạn để tìm.',
      solution: mau(khungDoi, '    sort(a.begin(), a.end());\n    int best = INT_MAX;\n    for (int i = 0; i + k - 1 < n; i++)                // đội gồm a[i], ..., a[i + k - 1]\n        best = min(best, a[i + k - 1] - a[i]);\n    cout << best << "\\n";')
    },
    tips: ['Xếp dãy tăng dần. Đội đều nhất luôn là k bạn đứng liền nhau.', 'Nếu đội bắt đầu từ vị trí i thì bạn cuối cùng ở vị trí i + k - 1.', 'Chênh lệch của đội là a[i + k - 1] - a[i]. Duyệt mọi i sao cho i + k - 1 < n, giữ số nhỏ nhất.'],
    after: 'Với k = 2, đây chính là bài hai bạn cao gần bằng nhau nhất.'
  },
  'diem-hen': {
    id: 'diem-hen', title: 'Điểm hẹn', reference: 'python',
    statement: `<p>Nhà của n bạn nằm dọc một con đường thẳng, nhà thứ i ở vị trí x<sub>i</sub>. Cả nhóm chọn một điểm hẹn có tọa độ nguyên trên đường, rồi mỗi bạn đi từ nhà tới đó. Tổng quãng đường của cả nhóm nhỏ nhất là bao nhiêu?</p>
    ${io('Dòng 1: n.<br>Dòng 2: vị trí của n nhà.', 'Tổng quãng đường nhỏ nhất.', '3\n11 0 1', '11')}
    <p>Giới hạn: 1 ≤ n ≤ 200.000. Mỗi vị trí từ −10<sup>9</sup> đến 10<sup>9</sup>. Thời gian: 3 giây.</p>`,
    predict: { q: 'Ba nhà ở vị trí 0, 1 và 11. Nên hẹn ở đâu?', options: [
      ['Ở 4, trung bình cộng của ba vị trí', false, 'Tổng quãng đường là 4 + 3 + 7 = 14. Còn chỗ tốt hơn.'],
      ['Ở 1, nhà đứng giữa', true, 'Tổng là 1 + 0 + 10 = 11. Hai bạn ở hai đầu cách nhau 11, nên dù hẹn ở đâu, riêng hai bạn này cũng đi ít nhất 11.'],
      ['Ở khoảng 5, chính giữa hai đầu', false, 'Tổng là 5 + 4 + 6 = 15. Hai bạn ở gần nhau đều phải đi xa vì một bạn.']
    ] },
    problem: {
      subtasks: [{ points: 40, text: 'n ≤ 1.000, vị trí từ −1.000.000 đến 1.000.000', ok: okHen(1000, 1e6) }, { points: 60, text: 'Không ràng buộc thêm', ok: okHen(N, 1e9) }],
      makeTests: tests(() => [H(0, [11, 0, 1]), H(0, [7]), H(0, [-5, 5]), H(0, [3, 3, 100, 3]), H(0, rand(317, 1000, -1000000, 1000000)), H(1, [1000000000, -1000000000, 1000000000, -1000000000]), H(1, rand(318, N, -1000000000, 1000000000)), H(1, rand(319, N - 1, -1000000000, 1000000000)), H(1, [...Array(100001).fill(-1000000000), ...Array(99999).fill(1000000000)])], diemHen),
      sample: { stdin: '3\n11 0 1\n', want: '11' }, starter: khungHen, size: t => t.a.length, describe: t => `Các nhà ${ta(t.a)}`,
      slowHint: 'Nếu bạn thử từng nhà làm điểm hẹn, mỗi lần thử lại phải cộng n quãng đường. Hãy nghĩ xem nhà nào chắc chắn tốt nhất.',
      overflowHint: 'tổng quãng đường có thể lên tới 200.000 tỷ. Khai báo biến tổng kiểu long long.',
      solution: mau(khungHen, '    sort(a.begin(), a.end());\n    int giua = a[n / 2];                // nhà đứng giữa\n    long long tong = 0;\n    for (int i = 0; i < n; i++) tong += abs((long long)a[i] - giua);\n    cout << tong << "\\n";')
    },
    tips: ['Ghép bạn ở xa nhất bên trái với bạn ở xa nhất bên phải. Hẹn ở đâu thì tổng của hai bạn này nhỏ nhất?', 'Bỏ cặp đó ra rồi ghép tiếp. Điểm nằm giữa mọi cặp chính là nhà đứng giữa sau khi xếp.', 'Xếp dãy, lấy giua = a[n / 2], rồi cộng khoảng cách từ mọi nhà tới đó vào một biến long long.'],
    after: 'Khi n chẵn, mọi điểm nằm giữa hai nhà ở giữa đều cho cùng một tổng, nên lấy a[n / 2] vẫn đúng.'
  },
  'phong-hoc': {
    id: 'phong-hoc', title: 'Phòng học sáng đèn', reference: 'python',
    statement: `<p>Một phòng tự học có n bạn đăng ký. Bạn thứ i ngồi từ thời điểm s tới thời điểm e. Đèn sáng khi có ít nhất một bạn trong phòng. Tổng cộng đèn sáng bao lâu?</p>
    ${io('Dòng 1: n.<br>n dòng tiếp theo, mỗi dòng gồm s và e.', 'Tổng thời gian đèn sáng.', '3\n8 12\n1 10\n2 5', '11')}
    <p>Giới hạn: 1 ≤ n ≤ 100.000. 0 ≤ s &lt; e ≤ 10<sup>9</sup>. Thời gian: 3 giây.</p>`,
    predict: { q: 'Với ví dụ trên, xếp theo giờ bắt đầu được (1, 10), (2, 5), (8, 12). Sau khi xét hai bạn đầu, đèn đang sáng tới lúc nào?', options: [
      ['Tới 5, giờ về của bạn vừa xét', false, 'Bạn thứ nhất vẫn còn ngồi tới 10. Người vào sau chưa chắc đã về sau.'],
      ['Tới 10', true, 'Phải giữ giờ về muộn nhất trong những bạn đã xét, không phải giờ về của bạn cuối cùng. Bạn thứ ba vào lúc 8 nên đèn sáng liên tục tới 12.'],
      ['Tới 15, vì 10 + 5', false, '5 là thời điểm bạn thứ hai ra về, không phải số giờ ngồi thêm.']
    ] },
    problem: {
      subtasks: [{ points: 30, text: 'n ≤ 1.000, thời điểm ≤ 10.000', ok: okPhong(1000, 10000) }, { points: 30, text: 'Không ai ngồi trọn trong lúc một bạn khác ngồi', ok: okPhong(100000, 1e9, true) }, { points: 40, text: 'Không ràng buộc thêm', ok: okPhong(100000, 1e9) }],
      makeTests: tests(() => [P(0, [[8, 12], [1, 10], [2, 5]]), P(0, [[0, 1]]), P(0, [[5, 8], [1, 3]]), P(0, [[1, 4], [4, 6]]), P(0, khoang(320, 1000, 10000, 30)), P(1, [[6, 9], [1, 3], [2, 5]]), P(1, Array.from({ length: 100000 }, (_, i) => (i * 7919) % 100000).map(i => [i * 100, i * 100 + 500000000])), P(1, noiTiep(100000, 9000)), P(2, [[0, 1000000000], [5, 6], [999999999, 1000000000]]), P(2, khoang(322, 100000, 1000000000, 20000)), P(2, khoang(324, 100000, 1000000000, 900000000))], sangDen),
      sample: { stdin: '3\n8 12\n1 10\n2 5\n', want: '11' }, starter: khungPhong, size: t => t.v.length, describe: t => (t.v.length <= 4 ? `Các khoảng ${t.v.map(x => `(${x.join(', ')})`).join(', ')}` : `${fmt(t.v.length)} bạn`),
      slowHint: 'Nếu bạn đánh dấu từng thời điểm, hãy để ý thời điểm lên tới 1 tỷ. Xếp theo giờ bắt đầu rồi chỉ xét từng bạn một lần.',
      solution: mau(khungPhong, '    sort(v.begin(), v.end());            // xếp theo giờ bắt đầu\n    int tong = 0, het = 0;               // het: đèn đã được tính sáng tới lúc này\n    for (int i = 0; i < n; i++) {\n        int tu = max(v[i].first, het);   // phần trước het đã tính rồi\n        if (v[i].second > tu) tong += v[i].second - tu;\n        het = max(het, v[i].second);\n    }\n    cout << tong << "\\n";')
    },
    tips: ['Lệnh sort(v.begin(), v.end()) với pair sẽ xếp theo phần first, tức là theo giờ bắt đầu.', 'Giữ biến het: đèn đã được tính là sáng tới lúc nào. Với mỗi bạn, chỉ cộng phần nằm sau het.', 'Nhớ cập nhật het = max(het, giờ về). Viết het = giờ về là sai khi bạn sau về sớm hơn bạn trước.'],
    after: 'Các khoảng thời gian trong đề thường trông rối. Xếp theo giờ bắt đầu rồi thì chỉ cần nhớ một số: giờ kết thúc muộn nhất tới lúc này.'
  }
};
