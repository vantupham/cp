// Cầu nối giữa giao diện và hai worker: biên dịch và chạy.
let compiler, seq = 0;
const waiting = new Map();
export const progress = { listener: null };

function getCompiler() {
  if (compiler) return compiler;
  compiler = new Worker(new URL('./workers/compile.worker.js', import.meta.url), { type: 'module' });
  const fail = msg => { for (const r of waiting.values()) r({ ok: false, log: '', internal: msg }); waiting.clear(); compiler = null; };
  compiler.onmessage = ({ data }) => {
    if (data.type === 'progress') return progress.listener && progress.listener(data.value);
    const r = waiting.get(data.id); waiting.delete(data.id); r && r(data);
    if (data.internal) { compiler && compiler.terminate(); compiler = null; }
  };
  compiler.onerror = e => fail(e.message || 'Không khởi động được trình biên dịch');
  return compiler;
}

/** Trả về {ok, wasm, log, internal}. overflow=true: bản dò tràn số, dùng để chẩn đoán. */
export async function compile(source, { overflow = false } = {}) {
  const id = ++seq;
  return new Promise(r => { waiting.set(id, r); getCompiler().postMessage({ id, source, overflow }); });
}

/** Chạy một input. wasm là kết quả của compile(). Trả về {status: ok|re|tle, stdout, ms, reason, stderr}. */
export async function run(wasm, stdin, limitMs = 3000) {
  // Mỗi lần chạy một module mới. Dùng chung module thì WebKit (Safari) có lúc chạy chậm hơn khoảng 10 lần
  // sau khi một worker bị tắt, làm code đúng bị báo quá giờ.
  const module = await WebAssembly.compile(wasm);
  return new Promise(resolve => {
    const w = new Worker(new URL('./workers/run.worker.js', import.meta.url), { type: 'module' });
    let timer = setTimeout(() => end({ status: 're', reason: 'Không khởi động được', stdout: '', ms: 0 }), 20000);
    const end = r => { clearTimeout(timer); w.terminate(); resolve(r); };
    w.onmessage = ({ data }) => {
      if (data.type === 'start') { clearTimeout(timer); timer = setTimeout(() => end({ status: 'tle', stdout: '', ms: limitMs, reason: '' }), limitMs); }
      else end(data);
    };
    w.onerror = e => end({ status: 're', reason: e.message, stdout: '', ms: 0 });
    w.postMessage({ module, stdin });
  });
}

export function explainCrash(r) {
  const s = (r.reason || '') + ' ' + (r.stderr || '');
  if (r.reason === 'output') return 'Chương trình in ra quá nhiều. Kiểm tra lại vòng lặp có lệnh in.';
  if (/divide by zero|remainder by zero/.test(s)) return 'Có phép chia cho 0.';
  if (/stack|recursion/i.test(s)) return 'Đệ quy quá sâu. Kiểm tra điều kiện dừng.';
  if (/libc\+\+ Hardening|out of bounds|index/i.test(s)) return 'Truy cập ngoài phạm vi mảng. Kiểm tra chỉ số đầu và cuối vòng lặp.';
  if (/^exit/.test(r.reason)) return `Hàm main trả về ${r.reason.slice(5)} thay vì 0.`;
  return 'Chương trình dừng đột ngột. Thường gặp nhất: truy cập ngoài mảng, hoặc hàm thiếu return.';
}

const TIPS = [
  [/chained comparison|comparisons like/, 'C++ không hiểu so sánh nối tiếp như Python. Thay 1 < x < 5 bằng 1 < x && x < 5.'],
  [/expected ';'/, "Thiếu dấu ; ở cuối câu lệnh ngay trước vị trí này."],
  [/use of undeclared identifier '([^']+)'/, m => `Tên "${m[1]}" chưa được khai báo. Kiểm tra chính tả, hoặc dòng using namespace std;`],
  [/expected '}'/, 'Thiếu dấu } để đóng một khối lệnh.'],
  [/expected '\)'/, 'Thiếu dấu ) hoặc viết sai biểu thức trong ngoặc.'],
  [/redefinition of '([^']+)'/, m => `Tên "${m[1]}" được khai báo hai lần trong cùng một khối.`],
  [/no matching (?:member )?function for call to '([^']+)'/, m => `Gọi "${m[1]}" với số lượng hoặc kiểu tham số chưa đúng.`],
  [/no member named '([^']+)'/, m => `Kiểu dữ liệu này không có "${m[1]}".`],
  [/invalid operands/, 'Phép toán không dùng được với hai kiểu dữ liệu này.'],
  [/file not found/, 'Thư viện này không có sẵn trên trang. Hãy dùng #include <bits/stdc++.h>.'],
  [/cannot use '(throw|try)'/, 'Trang này chưa hỗ trợ try/throw. Hãy bỏ phần đó.']
];
// Code vẫn chạy được nhưng nhiều khả năng sai ý. Chỉ hiện những cảnh báo dịch được.
const WARNINGS = [
  [/result of an assignment as a condition/, 'Dấu = trong điều kiện là phép gán. Muốn so sánh thì viết ==.'],
  [/variable '([^']+)' is (?:used )?uninitialized/, m => `Biến "${m[1]}" được dùng khi chưa có giá trị ban đầu. C++ không tự đặt nó bằng 0.`],
  [/(for|while) loop has empty body/, m => `Có dấu ; ngay sau ${m[1]} (...), nên vòng lặp không làm gì cả.`],
  [/if statement has empty body/, 'Có dấu ; ngay sau if (...), nên lệnh phía sau luôn chạy.'],
  [/comparison result unused/, 'Dòng này chỉ so sánh rồi bỏ kết quả. Muốn gán thì viết một dấu =.'],
  [/result of '.*\^.*' is/, 'Dấu ^ không phải lũy thừa trong C++. Hãy viết hẳn số đó ra, hoặc dùng vòng lặp để nhân.'],
  [/expression of type 'bool' is always/, 'Phép so sánh nối tiếp này luôn cho cùng một kết quả. Tách ra và nối bằng &&.']
];
export function readWarnings(log) {
  const out = [];
  for (const m of log.matchAll(/main\.cpp:(\d+):\d+: warning: (.*)/g)) {
    const w = WARNINGS.find(([re]) => re.test(m[2])); if (!w) continue;
    const text = typeof w[1] === 'function' ? w[1](m[2].match(w[0])) : w[1];
    if (!out.some(x => x.line === +m[1] && x.text === text)) out.push({ line: +m[1], text });
  }
  return out.slice(0, 3);
}
/** Rút các lỗi biên dịch thành danh sách {line, text, raw}. */
export function readErrors(log) {
  const out = [];
  for (const m of log.matchAll(/main\.cpp:(\d+):\d+: (?:fatal )?error: (.*)/g)) {
    const tip = TIPS.find(([re]) => re.test(m[2]));
    out.push({ line: +m[1], raw: m[2], text: tip ? (typeof tip[1] === 'function' ? tip[1](m[2].match(tip[0])) : tip[1]) : '' });
  }
  return out.slice(0, 3);
}
