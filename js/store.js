// Tiến độ chỉ nằm trong trình duyệt của người học, không gửi đi đâu.
// v2: { broken: { [idMan]: {size, sign, title} }, lessons: { [idBai]: {gate, code, note, done} } }
const KEY = 'nghi-roi-code-v2', OLD = 'nghi-roi-code-v1';
const OLD_LESSON = 'doan-con-tong-k'; // v1 chỉ có một bài
const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const entries = (x, fn) => Object.fromEntries(Object.entries(isObj(x) ? x : {}).filter(([, v]) => isObj(v)).map(([k, v]) => [k, fn(v)]));

function cleanLesson(x) {
  return { gate: Number.isInteger(x.gate) ? Math.min(5, Math.max(1, x.gate)) : 1, code: typeof x.code === 'string' ? x.code : null,
    note: typeof x.note === 'string' ? x.note : '', done: x.done === true };
}
const cleanBroken = x => ({ size: Number.isFinite(x.size) ? x.size : Infinity, sign: String(x.sign ?? ''), title: String(x.title ?? '') });
function read(storage, key) { try { const x = JSON.parse(storage.getItem(key)); return isObj(x) ? x : null; } catch { return null; } }

/** Đọc v2; chưa có hoặc hỏng thì chuyển từ v1. Khóa v1 được giữ nguyên làm bản dự phòng. */
export function load(storage) {
  const v2 = read(storage, KEY);
  if (v2) return { broken: entries(v2.broken, cleanBroken), lessons: entries(v2.lessons, cleanLesson) };
  const v1 = read(storage, OLD);
  return v1 ? { broken: entries(v1.broken, cleanBroken), lessons: { [OLD_LESSON]: cleanLesson(v1) } } : { broken: {}, lessons: {} };
}

let state = { broken: {}, lessons: {} };
try { state = load(localStorage); } catch {}
export const get = () => state;
export function set(patch) { state = { ...state, ...patch }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
export const getLesson = id => state.lessons[id] || cleanLesson({});
export const setLesson = (id, patch) => set({ lessons: { ...state.lessons, [id]: { ...getLesson(id), ...patch } } });
// Phải xóa cả v1, nếu không tiến độ cũ sẽ được chuyển sang lại.
export function reset() { try { localStorage.removeItem(KEY); localStorage.removeItem(OLD); } catch {} location.reload(); }
