// Tiến độ chỉ nằm trong trình duyệt của người học, không gửi đi đâu.
// v2: { broken: { [idMan]: {size, sign, title} }, lessons: { [idBai]: {gate, code, note, done, first?} }, rev? }
// first chỉ có ở thử thách đoán quá giờ: lần đoán đầu đúng hay sai.
// rev chỉ có sau khi nhập file, đổi mỗi lần toàn bộ tiến độ bị thay, để các tab khác nhận ra.
const KEY = 'nghi-roi-code-v2', OLD = 'nghi-roi-code-v1', BEFORE = 'nghi-roi-code-truoc-khi-nhap';
const OLD_LESSON = 'doan-con-tong-k'; // v1 chỉ có một bài
const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const entries = (x, fn) => Object.fromEntries(Object.entries(isObj(x) ? x : {}).filter(([, v]) => isObj(v)).map(([k, v]) => [k, fn(v)]));

function cleanLesson(x) {
  return { gate: Number.isInteger(x.gate) ? Math.min(5, Math.max(1, x.gate)) : 1, code: typeof x.code === 'string' ? x.code : null,
    note: typeof x.note === 'string' ? x.note : '', done: x.done === true,
    ...(typeof x.first === 'boolean' ? { first: x.first } : {}) };
}
const cleanBroken = x => ({ size: Number.isFinite(x.size) ? x.size : Infinity, sign: String(x.sign ?? ''), title: String(x.title ?? '') });
export const clean = x => ({ broken: entries(x.broken, cleanBroken), lessons: entries(x.lessons, cleanLesson), ...(Number.isFinite(x.rev) ? { rev: x.rev } : {}) });
export const started = l => l.gate > 1 || l.code !== null || l.note !== '' || l.done;
export const hasProgress = s => Object.keys(s.broken).length > 0 || Object.values(s.lessons).some(started);
function read(storage, key) { try { const x = JSON.parse(storage.getItem(key)); return isObj(x) ? x : null; } catch { return null; } }

/** Đọc v2; chưa có hoặc hỏng thì chuyển từ v1. Khóa v1 được giữ nguyên làm bản dự phòng. */
export function load(storage) {
  const v2 = read(storage, KEY);
  if (v2) return clean(v2);
  const v1 = read(storage, OLD);
  return v1 ? { broken: entries(v1.broken, cleanBroken), lessons: { [OLD_LESSON]: cleanLesson(v1) } } : { broken: {}, lessons: {} };
}

let state = { broken: {}, lessons: {} };
try { state = load(localStorage); } catch {}
export const get = () => state;
export function set(patch) { state = { ...state, ...patch }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
export const getLesson = id => state.lessons[id] || cleanLesson({});
export const setLesson = (id, patch) => set({ lessons: { ...state.lessons, [id]: { ...getLesson(id), ...patch } } });

/** Thay toàn bộ tiến độ, giữ bản cũ để hoàn tác. Trả về false và giữ nguyên dữ liệu cũ nếu không ghi được. */
export function replace({ broken, lessons }) {
  const next = { broken, lessons, rev: Date.now() };
  let old = null;
  try {
    old = localStorage.getItem(BEFORE);
    localStorage.setItem(BEFORE, JSON.stringify(state));
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    try { if (old === null) localStorage.removeItem(BEFORE); else localStorage.setItem(BEFORE, old); } catch {}
    return false;
  }
  state = next; return true;
}
/** Tiến độ trước lần nhập gần nhất, hoặc null. */
export function before() { try { const x = read(localStorage, BEFORE); return x && clean(x); } catch { return null; } }
export function undo() {
  const old = before(); if (!old) return false;
  const next = { ...old, rev: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(next)); localStorage.removeItem(BEFORE); } catch { return false; }
  state = next; return true;
}

/** Gọi fn(replaced) khi tab khác vừa ghi. replaced: toàn bộ tiến độ đã bị thay hoặc xóa. */
export function onExternal(fn) {
  const sync = () => {
    const old = state;
    try { state = load(localStorage); } catch { return; }
    fn(state.rev !== old.rev || (hasProgress(old) && !hasProgress(state)));
  };
  addEventListener('storage', e => { if (e.key === null || e.key === KEY || e.key === OLD) sync(); });
  addEventListener('pageshow', e => { if (e.persisted) sync(); }); // quay lại bằng nút Back
}
// Phải xóa cả v1, nếu không tiến độ cũ sẽ được chuyển sang lại.
export function reset() { try { localStorage.removeItem(KEY); localStorage.removeItem(OLD); localStorage.removeItem(BEFORE); } catch {} location.reload(); }
