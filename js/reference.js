// Bảng đối chiếu cú pháp cho học sinh đã biết Python. Chỉ để tra khi viết code.
import { h } from './dom.js';
const ROWS = [
  ['n = int(input())', 'int n;\ncin >> n;'],
  ['a = list(map(int, input().split()))', 'vector<int> a(n);\nfor (int &x : a) cin >> x;'],
  ['s = input()', 'string s;\ngetline(cin, s);', 'Nếu ngay trước đó có cin >>, gọi cin.ignore() trước.'],
  ['for _ in range(int(input())):', 'int t;\ncin >> t;\nwhile (t--) { }'],
  ['for s in sys.stdin:', 'while (cin >> x) { }', 'C++ đọc từng số, không đọc từng dòng.'],
  ['print(x)', 'cout << x << "\\n";'],
  ['print(f"{x:.2f}")', 'cout << fixed\n     << setprecision(2) << x;'],
  ['if x > 0 and y > 0:', 'if (x > 0 && y > 0) { }'],
  ['elif x == 0 or y == 0:', 'else if (x == 0 || y == 0) { }'],
  ['for i in range(n):', 'for (int i = 0; i < n; i++) { }'],
  ['while x > 0:', 'while (x > 0) { }'],
  ['x // 10', 'x / 10', 'Hai số int chia nhau thì bỏ phần lẻ.'],
  ['x % 2', 'x % 2', 'Khác nhau với số âm: -7 % 2 trong Python là 1, trong C++ là -1.'],
  ['x ** 2', 'x * x', 'Dấu ^ trong C++ không phải lũy thừa.'],
  ['1 < x < 5', '1 < x && x < 5', 'C++ không hiểu so sánh nối tiếp như Python.'],
  ['len(a)', '(int)a.size()'],
  ['a.append(x)', 'a.push_back(x);'],
  ['a.sort()', 'sort(a.begin(), a.end());'],
  ['a.sort(reverse=True)', 'sort(a.rbegin(), a.rend());'],
  ['a.sort(key=lambda x: -x)', 'sort(a.begin(), a.end(),\n  [](int x, int y) {\n    return x > y;\n  });', 'C++ không dùng key. Hàm so sánh trả lời câu hỏi: x có phải đứng trước y không?'],
  ['p = (3, 5)\np[0], p[1]', 'pair<int,int> p = {3, 5};\np.first, p.second'],
  ['a[-1]', 'a[n - 1]', 'C++ không có chỉ số âm. a[-1] là truy cập ngoài mảng.']
];
export function pythonTable() {
  return h('details', {}, h('summary', {}, 'Bảng đối chiếu Python và C++'),
    h('p', {}, 'Ba điều khác nhất: mỗi biến phải khai báo kiểu, mỗi lệnh kết thúc bằng dấu ;, và khối lệnh nằm trong { } thay vì thụt dòng.'),
    h('table', { class: 'ref' }, h('thead', {}, h('tr', {}, h('th', {}, 'Python'), h('th', {}, 'C++'))),
      h('tbody', {}, ROWS.map(([p, c, note]) => h('tr', {}, h('td', {}, h('code', {}, p)), h('td', {}, h('code', {}, c), note ? h('p', { class: 'rules' }, note) : ''))))));
}
