// Thử thách chặng 1: đoán chương trình nào quá giờ. Chương trình nào cũng cho kết quả đúng.
// guess: steps là các mức số bước [nhãn, đúng?, lời giải thích], why là kết luận. heavy: số thứ tự test dùng để chạy thật.
// Có bugs (dòng tốn thời gian nhất) là chương trình chậm, phải sửa. Không có bugs là chương trình kịp giờ.
import { fmt } from '../../dom.js';
import { rand } from '../random.js';
import { tests, io } from '../practice.js';
import { levelUrl } from '../levels.js';

const code = than => `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n${than.trim().split('\n').map(l => '    ' + l).join('\n')}\n}\n`;
const thay = (s, ...cap) => cap.reduce((r, [a, b]) => { if (r.split(a).length !== 2) throw new Error('thay: ' + a); return r.replace(a, () => b); }, s);
const bai = id => `bai-hoc.html?id=${id}`, D = (sub, a) => ({ sub, a, doc: `${a.length}\n${a.join(' ')}\n` }), ta = a => (a.length <= 8 ? `Dãy ${a.join(', ')}` : `Dãy ${fmt(a.length)} số`);
const okDay = (n, m) => t => t.a.length >= 1 && t.a.length <= n && t.a.every(x => x >= 1 && x <= m), N = 200000, M = 1000000;
const khacNhau = n => Array.from({ length: n }, (_, i) => i * 5 + 1);
const haiMuc = ok => [{ points: 40, text: 'n ≤ 1.000', ok: ok(1000, M) }, { points: 60, text: 'n ≤ 200.000', ok: ok(N, M) }];

const nhom = code(`int n;
cin >> n;
vector<int> a(n);
for (int i = 0; i < n; i++) cin >> a[i];
int dem = 0;
int i = 0;
while (i < n) {
    int j = i;
    while (j < n && a[j] == a[i]) j++;
    dem++;
    i = j;
}
cout << dem << "\\n";`);

const motLan = code(`int n;
cin >> n;
vector<int> a(n);
for (int i = 0; i < n; i++) cin >> a[i];
int dem = 0;
for (int i = 0; i < n; i++) {
    if (count(a.begin(), a.end(), a[i]) == 1) dem++;
}
cout << dem << "\\n";`);

const K = (sub, s, a, b, c) => ({ sub, s, a, b, c, doc: `${s} ${a} ${b} ${c}\n` });
const okKeo = m => t => t.s >= 1 && t.s <= m && [t.a, t.b, t.c].every(x => x >= 1 && x <= t.s);
// Thêm dần từng loại kẹo: so[t] là số cách mua hết đúng t đồng.
const cachMua = ({ s, a, b, c }) => { const so = new Array(s + 1).fill(0); so[0] = 1; for (const g of [a, b, c]) for (let t = g; t <= s; t++) so[t] += so[t - g]; return so[s]; };
const muaKeo = code(`int s, a, b, c;
cin >> s >> a >> b >> c;
long long dem = 0;
for (int x = 0; x * a <= s; x++) {
    for (int y = 0; y * b <= s; y++) {
        for (int z = 0; z * c <= s; z++) {
            if (x * a + y * b + z * c == s) dem++;
        }
    }
}
cout << dem << "\\n";`);

// Số tới 10^18 vượt 2^53, nên giữ ở dạng BigInt.
const C = (sub, v) => ({ sub, v, doc: `${v.length}\n${v.join('\n')}\n` }), LON = 10n ** 18n;
const okChia = (n, m) => t => t.v.length >= 1 && t.v.length <= n && t.v.every(x => x >= 1n && x <= m);
const chiaDoi = code(`int q;
cin >> q;
long long tong = 0;
while (q--) {
    long long x;
    cin >> x;
    while (x > 0) {
        x /= 2;
        tong++;
    }
}
cout << tong << "\\n";`);

const P = (sub, n) => ({ sub, n, doc: n + '\n' }), okNT = m => t => t.n >= 1 && t.n <= m;
const laNT = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const nguyenTo = code(`long long n;
cin >> n;
bool nt = n > 1;
for (long long i = 2; i < n; i++) {
    if (n % i == 0) {
        nt = false;
        break;
    }
}
cout << (nt ? "CO" : "KHONG") << "\\n";`);

const DOC = 'Đọc input chỉ tốn n bước. Dãy có 200.000 số thì không đáng kể.', MOT = 'Dòng này chỉ chạy một lần.';
export const lesson = {
  id: 'thu-thach-1', title: 'Đoán code nào quá giờ',
  statement: '<p>Cả 5 chương trình dưới đây đều cho kết quả đúng. Nhưng đúng chưa đủ: với input lớn nhất, có chương trình chạy xong trong chớp mắt, có chương trình chạy quá 3 giây.</p><p>Với mỗi chương trình, bạn đoán trước rồi trang chạy thật. Chương trình nào quá giờ thì bạn sửa cho kịp. Đoán sai vẫn được làm tiếp.</p>',
  after: 'Trước khi viết một dòng code nào, hãy làm đúng việc bạn vừa làm: đếm số bước trong trường hợp tệ nhất, rồi so với 3 giây.',
  programs: [
    {
      title: 'Đếm nhóm',
      statement: `<p>Cho một dãy số. Các số bằng nhau đứng liền nhau tạo thành một nhóm. Đếm số nhóm.</p>
      ${io('Dòng 1: n.<br>Dòng 2: n số.', 'Số nhóm.', '7\n4 4 9 9 9 4 1', '4')}
      <p>Giới hạn: 1 ≤ n ≤ 200.000. Mỗi số từ 1 đến 1.000.000.</p>`,
      guess: {
        steps: [
          ['Khoảng 400 nghìn bước', true, 'Biến j không bao giờ lùi lại, vì sau mỗi nhóm i nhảy thẳng tới j. Mỗi số được đi qua một lần, cộng thêm vài bước cho mỗi nhóm.'],
          ['Khoảng 20 tỷ bước', false, 'Con số này đúng khi vòng trong lúc nào cũng duyệt lại từ đầu hoặc tới cuối dãy. Ở đây vòng trong dừng ở cuối nhóm, rồi i nhảy tới đúng chỗ đó.'],
          ['Khoảng 40 tỷ bước', false, 'Đó là 200.000 × 200.000. Hai vòng lồng nhau không có nghĩa là luôn nhân với nhau. Hãy xem sau vòng trong, i nhảy tới đâu.']],
        why: 'Muốn biết hai vòng lồng nhau tốn bao nhiêu, hãy hỏi: tính trên cả chương trình, dòng trong cùng chạy tổng cộng mấy lần? Ở đây j++ chạy đúng n lần.'
      },
      problem: {
        heavy: 6, subtasks: haiMuc(okDay), describe: t => ta(t.a), starter: nhom, solution: nhom, sample: { stdin: '7\n4 4 9 9 9 4 1\n', want: '4' },
        makeTests: tests(() => [D(0, [4, 4, 9, 9, 9, 4, 1]), D(0, [5]), D(0, [3, 3, 3]), D(0, rand(201, 1000, 1, 3)), D(1, Array(N).fill(7)), D(1, rand(202, N, 1, 2)), D(1, khacNhau(N).map(x => x % M + 1))], t => t.a.filter((x, i) => x !== t.a[i - 1]).length)
      },
      sign: 'Hai vòng lồng nhau mà biến chạy không bao giờ lùi lại: chỉ tốn n bước.',
      back: [[bai('nhieu-uoc'), 'Số nhiều ước nhất']]
    },
    {
      title: 'Xuất hiện một lần',
      statement: `<p>Cho một dãy số. Có bao nhiêu số xuất hiện đúng một lần?</p>
      ${io('Dòng 1: n.<br>Dòng 2: n số.', 'Số lượng số xuất hiện đúng một lần.', '6\n5 8 5 2 9 2', '2')}
      <p>Giới hạn: 1 ≤ n ≤ 200.000. Mỗi số từ 1 đến 1.000.000.</p>`,
      guess: {
        steps: [
          ['Khoảng 200 nghìn bước', false, 'Vòng lặp đúng là chạy 200.000 lần. Nhưng mỗi lần có gọi hàm count, và hàm này không miễn phí.'],
          ['Khoảng 4 triệu bước', false, 'Con số này đúng nếu count chỉ cần khoảng 20 bước. Nhưng dãy chưa được sắp xếp, nên muốn đếm thì phải xem từng số.'],
          ['Khoảng 40 tỷ bước', true, 'Mỗi lần gọi, count duyệt hết cả dãy: 200.000 bước. Gọi 200.000 lần là 40 tỷ bước.']],
        why: 'Code chỉ có một vòng lặp, nhưng count là một vòng lặp nữa được giấu đi. Với mốc 100 triệu bước mỗi giây, 40 tỷ bước là khoảng 400 giây.'
      },
      bugs: [{ at: ['if (count(a.begin(), a.end(), a[i]) == 1) dem++;'], why: 'Hàm count duyệt lại cả dãy, và nó được gọi n lần. Tổng cộng n × n bước.' }],
      innocent: {
        'int n;': MOT, 'cin >> n;': MOT, 'vector<int> a(n);': 'Tạo vector tốn n bước, nhưng chỉ làm một lần.', 'for (int i = 0; i < n; i++) cin >> a[i];': DOC,
        'int dem = 0;': MOT, 'for (int i = 0; i < n; i++) {': 'Bản thân vòng lặp này chỉ lặp n lần. Hãy xem mỗi lần lặp phải làm bao nhiêu việc.', 'cout << dem << "\\n";': MOT
      },
      problem: {
        heavy: 4, subtasks: haiMuc(okDay), describe: t => ta(t.a), starter: motLan, sample: { stdin: '6\n5 8 5 2 9 2\n', want: '2' },
        solution: thay(motLan, ['    int dem = 0;\n', '    vector<int> so(1000001);          // so[x] là số lần x xuất hiện\n    for (int x : a) so[x]++;\n    int dem = 0;\n'], ['count(a.begin(), a.end(), a[i]) == 1', 'so[a[i]] == 1']),
        makeTests: tests(() => [D(0, [5, 8, 5, 2, 9, 2]), D(0, [1000000]), D(0, [3, 3, 3]), D(0, rand(203, 1000, 1, 1000)), D(1, khacNhau(N).map(x => x % M + 1)), D(1, rand(204, N, 1, M)), D(1, rand(205, N, 999000, M))],
          t => { const c = new Map(); for (const x of t.a) c.set(x, (c.get(x) || 0) + 1); return [...c.values()].filter(x => x === 1).length; })
      },
      tips: ['Code đếm lại từ đầu cho mỗi số. Có cách nào đếm cho mọi số chỉ trong một lần duyệt không?', 'Các số không vượt quá 1.000.000, nên có thể dùng chính giá trị của số làm chỉ số của một vector đếm.', 'Khai báo vector<int> so(1000001); rồi với mỗi x trong dãy, làm so[x]++. Sau đó so[a[i]] cho biết a[i] xuất hiện mấy lần.'],
      sign: 'Gọi count, find hay erase trong vòng lặp: nhân thêm n bước.',
      back: [[bai('ghe-da-ngoi'), 'Ghế đã ngồi'], [bai('xep-hang'), 'Xếp hàng mua vé']]
    },
    {
      title: 'Mua kẹo hết tiền',
      statement: `<p>Cửa hàng có ba loại kẹo, giá a, b và c đồng một viên. Bạn có s đồng và muốn tiêu hết, không thừa đồng nào. Có bao nhiêu cách chọn số viên của từng loại?</p>
      ${io('Bốn số s, a, b, c.', 'Số cách mua.', '10 2 3 5', '4')}
      <p>Giới hạn: 1 ≤ s ≤ 10.000. Mỗi giá từ 1 đến s.</p>`,
      guess: {
        steps: [
          ['Khoảng 1.000 tỷ bước', true, 'Tệ nhất là khi giá nào cũng bằng 1. Khi đó mỗi vòng lặp chạy khoảng 10.000 lần, và ba vòng lồng nhau thì nhân với nhau: 10.000 × 10.000 × 10.000.'],
          ['Khoảng 100 triệu bước', false, 'Đó là 10.000 × 10.000, mới tính hai vòng lặp. Code có ba vòng.'],
          ['Khoảng 30 nghìn bước', false, 'Đó là 10.000 + 10.000 + 10.000. Ba vòng này lồng nhau chứ không đứng cạnh nhau, nên phải nhân.']],
        why: '1.000 tỷ bước, với mốc 100 triệu bước mỗi giây, là khoảng 10.000 giây, gần 3 giờ. Để ý rằng giá càng rẻ thì code chạy càng lâu.'
      },
      bugs: [{ at: ['for (int z = 0; z * c <= s; z++) {', 'if (x * a + y * b + z * c == s) dem++;'], why: 'Phần trong cùng chạy cho mọi bộ ba x, y, z. Nhưng khi đã biết x và y thì số tiền còn lại cũng đã biết, không cần thử từng z nữa.' }],
      innocent: {
        'int s, a, b, c;': MOT, 'cin >> s >> a >> b >> c;': MOT, 'long long dem = 0;': MOT, 'for (int x = 0; x * a <= s; x++) {': 'Riêng vòng này chỉ lặp nhiều nhất khoảng 10.000 lần. Hãy tìm phần chạy nhiều lần nhất.',
        'for (int y = 0; y * b <= s; y++) {': 'Tính tới vòng này mới khoảng 100 triệu lần, vẫn kịp. Bên trong nó còn gì nữa?', 'cout << dem << "\\n";': MOT
      },
      problem: {
        heavy: 5, subtasks: [{ points: 40, text: 's ≤ 100', ok: okKeo(100) }, { points: 60, text: 's ≤ 10.000', ok: okKeo(10000) }],
        describe: t => `s = ${fmt(t.s)}, giá ${fmt(t.a)}, ${fmt(t.b)}, ${fmt(t.c)}`, starter: muaKeo, sample: { stdin: '10 2 3 5\n', want: '4' },
        solution: thay(muaKeo, ['y * b <= s', 'x * a + y * b <= s'], ['            for (int z = 0; z * c <= s; z++) {\n                if (x * a + y * b + z * c == s) dem++;\n            }\n', '            int con = s - x * a - y * b;      // tiền còn lại để mua loại thứ ba\n            if (con % c == 0) dem++;\n']),
        makeTests: tests(() => [K(0, 10, 2, 3, 5), K(0, 7, 4, 6, 5), K(0, 100, 1, 1, 1), K(0, 100, 7, 100, 3), K(0, 9, 3, 3, 3), K(1, 10000, 1, 1, 1), K(1, 10000, 1, 2, 5), K(1, 9999, 1, 1, 9999), K(1, 9999, 2, 4, 6)], cachMua)
      },
      tips: ['Đã chọn x viên loại một và y viên loại hai. Còn lại bao nhiêu tiền?', 'Số tiền còn lại phải mua hết bằng loại kẹo thứ ba. Khi nào thì làm được?', 'Bỏ vòng lặp z. Tính con = s - x * a - y * b. Nếu con >= 0 và con % c == 0 thì có đúng một cách.'],
      sign: 'Biến cuối cùng suy ra được từ các biến kia: bỏ vòng lặp của nó.',
      back: [[bai('tram-trau'), 'Trăm trâu trăm cỏ']]
    },
    {
      title: 'Chia đôi tới hết',
      statement: `<p>Cho q số. Với mỗi số, chia đôi liên tục và bỏ phần dư, cho tới khi được 0. Tính tổng số lần chia của cả q số.</p>
      ${io('Dòng 1: q.<br>q dòng tiếp theo, mỗi dòng một số x.', 'Tổng số lần chia.', '3\n1\n5\n8', '8')}
      <p>Giới hạn: 1 ≤ q ≤ 100.000. 1 ≤ x ≤ 10<sup>18</sup>, tức 1 tỷ tỷ.</p>`,
      guess: {
        steps: [
          ['Khoảng 100 nghìn bước', false, 'Đó mới là số lần lặp của vòng ngoài. Với mỗi số, vòng trong còn phải chia nhiều lần.'],
          ['Khoảng 6 triệu bước', true, 'Chia đôi 10 lần thì số nhỏ đi khoảng 1.000 lần. Vậy 10¹⁸ chỉ cần khoảng 60 lần chia. Có 100.000 số thì hết 6 triệu bước.'],
          ['Hơn 1 tỷ tỷ bước', false, 'Con số này đúng nếu mỗi bước chỉ trừ đi 1. Nhưng ở đây x giảm một nửa sau mỗi bước, nên hết rất nhanh.']],
        why: 'Số trong đề lớn không có nghĩa là nhiều bước. Hãy nhìn xem biến thay đổi thế nào sau mỗi lần lặp: cộng trừ thì chậm, nhân chia thì rất nhanh. Viết gọn là O(log x).'
      },
      problem: {
        heavy: 4, subtasks: [{ points: 40, text: 'q ≤ 1.000, x ≤ 1.000.000', ok: okChia(1000, 1000000n) }, { points: 60, text: 'q ≤ 100.000, x ≤ 10¹⁸', ok: okChia(100000, LON) }],
        describe: t => (t.v.length <= 8 ? `Các số ${t.v.join(', ')}` : `${fmt(t.v.length)} số, số lớn nhất ${fmt(t.v.reduce((a, b) => (a > b ? a : b)))}`), starter: chiaDoi, solution: chiaDoi, sample: { stdin: '3\n1\n5\n8\n', want: '8' },
        makeTests: tests(() => [C(0, [1n, 5n, 8n]), C(0, [1n]), C(0, [1023n, 1024n]), C(0, rand(206, 1000, 1, 1000000).map(BigInt)), C(1, Array.from({ length: 100000 }, (_, i) => LON - BigInt(i))), C(1, rand(207, 100000, 1, 1000000000).map(x => BigInt(x) * 999999937n))],
          t => t.v.reduce((s, x) => s + x.toString(2).length, 0))
      },
      sign: 'Biến bị chia đôi sau mỗi bước: chỉ khoảng 60 bước, dù số lớn tới 10¹⁸.',
      back: [[bai('hang-rao'), 'Hàng rào ngắn nhất, cửa 2']]
    },
    {
      title: 'Số nguyên tố',
      statement: `<p>Cho số n. In CO nếu n là số nguyên tố, KHONG nếu không phải.</p>
      ${io('Một số n.', 'CO hoặc KHONG.', '91', 'KHONG')}
      <p>Giới hạn: 1 ≤ n ≤ 10<sup>12</sup>, tức 1.000 tỷ.</p>`,
      guess: {
        steps: [
          ['Chỉ vài bước, vì gặp ước là dừng', false, 'Đúng với các số có ước nhỏ: n chẵn thì dừng ngay ở i = 2. Nhưng câu hỏi là input tệ nhất. Số nào không có ước nhỏ?'],
          ['Khoảng 1 triệu bước', false, 'Đó là căn của 1.000 tỷ. Code này không dừng ở căn của n, hãy đọc lại điều kiện của vòng lặp.'],
          ['Khoảng 1.000 tỷ bước', true, 'Khi n là số nguyên tố, lệnh break không bao giờ chạy. Vòng lặp đi hết từ 2 tới n - 1.']],
        why: 'Thử với ví dụ thì code chạy xong tức thì, nên rất dễ tưởng là ổn. Khi có break, hãy tự hỏi input nào làm cho break không xảy ra.'
      },
      bugs: [{ at: ['for (long long i = 2; i < n; i++) {', 'if (n % i == 0) {'], why: 'Nếu n là số nguyên tố, vòng lặp thử mọi i từ 2 tới n - 1. Phần lớn các lần thử đó là thừa.' }],
      innocent: {
        'long long n;': MOT, 'cin >> n;': MOT, 'bool nt = n > 1;': MOT, 'nt = false;': 'Dòng này chạy nhiều nhất một lần, vì ngay sau nó là break.',
        'break;': 'Lệnh này giúp dừng sớm khi gặp ước. Nhưng có những n không bao giờ tới được đây.', 'cout << (nt ? "CO" : "KHONG") << "\\n";': MOT
      },
      problem: {
        heavy: 7, recheck: 7, overflowHint: 'có phép nhân vượt quá sức chứa của int. Khai báo i kiểu long long.',
        subtasks: [{ points: 40, text: 'n ≤ 1.000.000', ok: okNT(1e6) }, { points: 60, text: 'n ≤ 1.000 tỷ', ok: okNT(1e12) }],
        describe: t => `n = ${fmt(t.n)}`, starter: nguyenTo, solution: thay(nguyenTo, ['i < n;', 'i * i <= n;']), sample: { stdin: '91\n', want: 'KHONG' },
        makeTests: tests(() => [...[91, 1, 2, 4, 25, 999983, 1000000].map(n => P(0, n)), ...[999999999989, 999983 ** 2, 1e12, 999999999961].map(n => P(1, n))], t => (laNT(t.n) ? 'CO' : 'KHONG'))
      },
      tips: ['Nếu n = a × b thì hai số a và b có thể cùng lớn hơn căn của n không?', 'Nếu n có ước khác 1 và chính nó thì phải có một ước không vượt quá căn của n.', 'Đổi điều kiện vòng lặp thành i * i <= n. Dấu bằng là cần thiết: thử n = 25.'],
      sign: 'Vòng lặp có break: tính số bước cho input không bao giờ gặp break.',
      back: [[bai('nhieu-nguyen-to'), 'Nhiều số nguyên tố'], [levelUrl('so-nguyen-to'), 'màn Số nào chậm nhất']]
    }
  ]
};
