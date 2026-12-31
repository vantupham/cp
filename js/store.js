// Tiến độ chỉ nằm trong trình duyệt của người học, không gửi đi đâu.
const KEY = 'nghi-roi-code-v1';
let state = { broken: {}, gate: 1, code: null, note: '', done: false };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
export const get = () => state;
export function set(patch) { state = { ...state, ...patch }; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
export function reset() { try { localStorage.removeItem(KEY); } catch {} location.reload(); }
