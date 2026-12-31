// Vào/ra: cin và getline đọc cùng một dòng ký tự nhưng dừng ở chỗ khác nhau.
import { rand } from '../random.js';
import { khung, mau } from '../practice.js';
import { fillIn } from '../../widgets/fill-in.js';
import { reader } from '../../widgets/reader.js';

const N_MAX = 100, sum = s => s.d[0] + s.d[1] + s.d[2];
export const solve = v => v.reduce((best, s) => (sum(s) > sum(best) ? s : best)).ten;
const hs = (ten, ...d) => ({ ten, d }), T = (sub, ...v) => ({ sub, v });
const HO = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Vũ', 'Đặng'], DEM = ['Văn', 'Thị', 'Minh', 'Ngọc'], TEN = ['An', 'Bình', 'Chi', 'Dũng', 'Giang', 'Hà', 'Khoa', 'Linh', 'Nam', 'Quân'];
function lop(seed, n, dai) {
  const r = rand(seed, n * 6, 0, 1000);
  return Array.from({ length: n }, (_, i) => { const [a, b, c, ...d] = r.slice(i * 6, i * 6 + 6), ten = TEN[c % 10]; return hs(dai ? `${HO[a % 6]} ${DEM[b % 4]} ${ten}` : `${ten}${i + 1}`, ...d.map(x => x % 11)); });
}

const subtasks = [
  { points: 40, text: 'Mỗi tên chỉ có một từ', ok: t => t.v.length <= N_MAX && t.v.every(s => !/\s/.test(s.ten)) },
  { points: 60, text: 'Tên có thể có dấu cách', ok: t => t.v.length <= N_MAX && t.v.every(s => /^\S+( \S+)*$/.test(s.ten)) }
];
const makeTests = () => [
  T(0, hs('An', 8, 9, 7), hs('Chi', 9, 9, 9)), T(0, hs('Bình', 8, 8, 8), hs('Hà', 9, 9, 6)), T(0, hs('Nam', 5, 5, 5)), T(0, ...lop(51, N_MAX, false)),
  T(1, hs('Lê An', 8, 9, 7), hs('Trần Chi', 9, 9, 9), hs('Phạm Hà', 10, 8, 9)), T(1, hs('Vũ Ngọc Linh', 0, 0, 0)), T(1, hs('Khoa', 7, 7, 7), hs('Đặng Minh Quân', 10, 10, 10)), T(1, ...lop(52, 50, true)), T(1, ...lop(53, N_MAX, true))
].map(t => ({ ...t, stdin: `${t.v.length}\n${t.v.map(s => `${s.ten}\n${s.d.join(' ')}\n`).join('')}`, want: solve(t.v) }));

const starter = khung();
const solution = mau(starter, `    int n;
    cin >> n;
    string thuKhoa;
    int nhat = -1;                 // nhỏ hơn mọi tổng điểm
    for (int i = 0; i < n; i++) {
        cin.ignore();              // bỏ dấu xuống dòng mà cin >> để lại
        string ten;
        getline(cin, ten);
        int a, b, c;
        cin >> a >> b >> c;
        if (a + b + c > nhat) {    // dấu > giữ lại em đứng trước
            nhat = a + b + c;
            thuKhoa = ten;
        }
    }
    cout << thuKhoa << "\\n";`);

const CHU = /^\p{L}+( +\p{L}+)*$/u;
const level = {
  id: 'ignore-mot-lan', title: 'Bỏ qua một lần', tag: 'Vào/ra',
  task: 'Mỗi học sinh có một dòng tên và một dòng điểm. In tên em có điểm cao nhất, bằng nhau thì lấy em đứng trước. Một bạn cùng lớp chỉ gọi cin.ignore() một lần. Tìm một lớp làm code của bạn ấy sai.',
  rules: '1 đến 5 học sinh, tên chỉ gồm chữ cái và dấu cách, điểm từ 0 đến 100. Số n được thêm tự động',
  fields: [{ key: 'v', label: 'Một dòng tên, rồi một dòng điểm', value: 'Lê An\n90\nTrần Chi\n85', lines: true }],
  parse: f => {
    const l = f.v.trim().split('\n').map(x => x.trim()), v = [];
    if (l.length % 2 || l.length > 10) return { error: 'Cần 1 đến 5 học sinh, mỗi em đúng hai dòng: tên rồi điểm.' };
    for (let i = 0; i < l.length; i += 2) {
      if (!CHU.test(l[i]) || l[i].length > 30) return { error: `Dòng ${i + 1} phải là tên: chỉ gồm chữ cái và dấu cách, không quá 30 ký tự.` };
      if (!/^\d{1,3}$/.test(l[i + 1]) || +l[i + 1] > 100) return { error: `Dòng ${i + 2} phải là điểm: một số nguyên từ 0 đến 100.` };
      v.push([l[i], +l[i + 1]]);
    }
    return { v };
  },
  // Từ em thứ hai, getline lấy phải dòng rỗng rồi cin gặp chữ nên hỏng. Từ đó mọi điểm đọc được đều là 0.
  wrong: ({ v }) => v[0][0],
  right: ({ v }) => v.reduce((b, s) => (s[1] > b[1] ? s : b))[0],
  stdin: ({ v }) => `${v.length}\n${v.map(([t, d]) => `${t}\n${d}\n`).join('')}`, size: ({ v }) => v.length, unit: 'học sinh', par: 2,
  cpp: `int n;
cin >> n;
cin.ignore();
string best;
int nhat = -1;
for (int i = 0; i < n; i++) {
    string ten;
    getline(cin, ten);
    int diem = 0;
    cin >> diem;
    if (diem > nhat) {
        nhat = diem;
        best = ten;
    }
}
cout << best;`,
  hints: ['Em đầu tiên luôn được đọc đúng. Còn em thứ hai?', 'Sau cin >> diem, ký tự nào đang chờ được đọc?', 'Cho em thứ hai điểm cao hơn em đầu.'],
  why: 'cin >> diem để lại dấu xuống dòng. Ở vòng lặp sau, getline đọc được một dòng rỗng, rồi cin >> diem gặp chữ cái nên hỏng. Mọi lệnh đọc sau đó đều không lấy được gì.',
  fix: 'Đưa cin.ignore() vào trong vòng lặp, ngay trước getline.',
  sign: 'getline đứng sau cin >>: kiểm tra dấu xuống dòng còn sót, ở mọi vòng lặp chứ không chỉ lần đầu.'
};

const VAO = '2\nLê An\n8 9 7\nTrần Chi\n9 9 9\n';
const boQua = { line: 2, kind: 'ignore', choices: ['\n', '8', 'T'], why: 'cin >> luôn để lại dấu xuống dòng. Giờ nó đã được bỏ qua, và vị trí đọc nằm ở đầu dòng tên.' };
const docTen = (choices, why) => ({ line: 3, kind: 'getline', name: 'ten', choices, why });
const docDiem = (choices, why) => ({ line: 4, kind: 'cin', times: 3, name: 'a, b, c', choices, why });

export const lesson = {
  id: 'thu-khoa', title: 'Thủ khoa của lớp', reference: 'python',
  statement: `<p>Lớp có n học sinh, mỗi em có họ tên và điểm của ba môn. Hãy in tên em có tổng điểm cao nhất. Nếu có nhiều em bằng nhau, in em đứng trước trong danh sách.</p>
    <div class="io"><div><h2>Input</h2><p>Dòng 1: n.<br>Tiếp theo, mỗi em gồm hai dòng: một dòng họ tên, một dòng ba điểm.</p><pre>${VAO.trim()}</pre></div>
    <div><h2>Output</h2><p>Tên em có tổng điểm cao nhất.</p><pre>Trần Chi</pre></div></div>
    <p>Giới hạn: 1 ≤ n ≤ 100. Điểm là số nguyên từ 0 đến 10. Các từ trong tên cách nhau đúng một dấu cách. Thời gian: 3 giây.</p>`,
  problem: {
    makeTests, subtasks, sample: { stdin: VAO, want: 'Trần Chi' }, starter, solution, selfRead: true, size: t => t.v.length,
    describe: t => t.v.length <= 3 ? `Lớp có ${t.v.map(s => `${s.ten} (${s.d.join(', ')})`).join('; ')}` : `Lớp có ${t.v.length} học sinh`
  },
  understand: {
    widget: fillIn, params: {
      intro: 'Lớp có ba em, theo thứ tự: Lê An 8 9 7, Trần Chi 9 9 9, Phạm Hà 10 8 9. Tính tổng điểm từng em rồi tìm thủ khoa.',
      rows: [
        { label: 'Tổng của Lê An', answer: 24, hint: 'Cộng 8, 9 và 7.' }, { label: 'Tổng của Trần Chi', answer: 27, hint: 'Cộng ba số 9.' },
        { label: 'Tổng của Phạm Hà', answer: 27, hint: 'Cộng 10, 8 và 9.' }, { label: 'Thủ khoa là em thứ mấy?', answer: 2, hint: 'Hai em bằng điểm thì lấy em đứng trước.' }],
      end: 'Đúng, thủ khoa là Trần Chi.'
    },
    after: 'Phần tính toán rất dễ. Cái khó của bài này nằm ở chỗ khác: đọc đúng input.'
  },
  limits: {
    intro: 'n chỉ tới 100 nên thời gian không đáng lo. Chỗ dễ mất điểm là đọc input. Python đọc từng dòng, còn C++ coi cả input là một dãy ký tự và đọc dần từ trái sang phải. Hãy đoán xem đoạn code này đọc được gì.',
    widget: reader, params: {
      input: '2\nLê An\n8 9 7\n', code: 'int n;\nstring ten;\ncin >> n;\ngetline(cin, ten);',
      steps: [
        { line: 2, kind: 'cin', name: 'n', choices: ['2', '2 Lê An'], why: 'cin >> dừng ngay khi hết số. Dấu xuống dòng sau số 2 vẫn chưa được đọc.' },
        { line: 3, kind: 'getline', name: 'ten', choices: ['Lê An', 'Lê', ''], why: 'getline đọc tới dấu xuống dòng gần nhất. Ở đây đó là dấu còn sót sau số 2, nên nó không lấy được chữ nào.' }],
      end: 'Tên vẫn chưa được đọc. Đây là lỗi hay gặp nhất khi trộn cin >> với getline.'
    },
    questions: [{ q: 'Nếu dùng cin >> ten để đọc dòng "Lê An" thì ten bằng gì?', options: [
      ['Lê An', false, 'cin >> dừng ở khoảng trắng đầu tiên, dấu cách cũng là khoảng trắng.'],
      ['Lê', true, 'cin >> chỉ lấy một từ. Chữ "An" còn lại sẽ bị lệnh đọc điểm gặp phải, và hỏng từ đó.'],
      ['Chuỗi rỗng', false, 'cin >> tự bỏ qua khoảng trắng đứng trước, nên nó tới được chữ "Lê".']
    ] }, { q: 'Vậy dùng cin >> ten thì được bao nhiêu điểm?', options: [
      ['0', false, 'Vẫn có những test mà mỗi tên chỉ gồm một từ. Ở đó cin >> đọc đúng.'],
      ['40', true, 'Đúng ở 40 điểm có tên một từ. 60 điểm còn lại cần đọc cả dòng.'],
      ['100', false, 'Đề nói tên có thể có dấu cách, và 60 điểm nằm ở những test đó.']
    ] }]
  },
  approach: {
    question: { q: 'Cần đọc n bằng cin >> rồi đọc tên bằng getline. Phải thêm gì vào giữa?', options: [
      ['Không cần thêm gì', false, 'Khi đó getline lấy phải dòng rỗng, như bạn vừa thấy ở cửa 2. Cách này được 0 điểm.'],
      ['cin.ignore()', true, 'Lệnh này bỏ qua đúng một ký tự, ở đây là dấu xuống dòng còn sót.'],
      ['Một lệnh cin >> nữa', false, 'cin >> sẽ bỏ qua dấu xuống dòng, nhưng rồi lấy mất từ đầu tiên của tên.']
    ] },
    why: { title: 'Mỗi lệnh dừng ở một chỗ', text: 'cin >> bỏ qua khoảng trắng đứng trước, lấy một từ, rồi dừng trước khoảng trắng tiếp theo. getline lấy mọi thứ tới hết dòng và bỏ luôn dấu xuống dòng. Vì vậy chỉ cần cin.ignore() khi getline đứng ngay sau cin >>. Trong vòng lặp, điều đó xảy ra với mọi học sinh, không riêng em đầu.' },
    widget: reader, params: {
      input: VAO, code: 'cin >> n;\nfor (int i = 0; i < n; i++) {\n    cin.ignore();\n    getline(cin, ten);\n    cin >> a >> b >> c;\n}',
      steps: [
        { line: 0, kind: 'cin', name: 'n', choices: ['2', '2 Lê An'], why: 'Vị trí đọc dừng ngay trước dấu xuống dòng.' },
        boQua, docTen(['', 'Lê', 'Lê An'], 'getline lấy cả dòng, kể cả dấu cách, rồi bỏ luôn dấu xuống dòng ở cuối.'),
        docDiem(['8, 9, 7', '897'], 'Mỗi cin >> lấy một số. Dấu xuống dòng sau số 7 vẫn còn đó.'),
        boQua, docTen(['Trần Chi', '', 'Trần'], 'Nhờ có cin.ignore() trong vòng lặp nên em thứ hai cũng được đọc đúng.'),
        docDiem(['9, 9, 9', '8, 9, 7'], 'Đã đọc đủ hai em.')],
      end: 'Xong. Cả hai em đều được đọc đúng.'
    }
  },
  tips: ['Đọc n trước, rồi viết một vòng lặp chạy n lần. Mỗi lần đọc trọn một em.', 'Trong vòng lặp: cin.ignore(); getline(cin, ten); cin >> a >> b >> c;', 'Giữ hai biến: nhat (bắt đầu từ -1) và thuKhoa. Khi a + b + c > nhat thì cập nhật cả hai.'],
  review: {
    level,
    question: { q: 'Chỗ nào cần cin.ignore()?', options: [
      ['Giữa hai lệnh cin >>', false, 'cin >> tự bỏ qua mọi khoảng trắng đứng trước, kể cả dấu xuống dòng.'],
      ['Giữa hai lệnh getline', false, 'getline đã bỏ luôn dấu xuống dòng. Thêm cin.ignore() sẽ làm mất chữ đầu của dòng sau.'],
      ['Sau cin >> và trước getline', true, 'Chỉ trường hợp này mới còn sót dấu xuống dòng gây hại.']
    ] }
  }
};
