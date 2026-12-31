// Xuất và nhập tiến độ bằng file JSON. Chỉ xử lý nội dung file, việc lưu nằm ở store.js.
import { clean, hasProgress, started } from './store.js';
const APP = 'nghi-roi-code', VERSION = 2;
export const MAX_BYTES = 1 << 20;
const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);

export function fileName(d = new Date()) {
  const two = n => String(n).padStart(2, '0');
  return `${APP}-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}.json`;
}
export const toText = ({ broken, lessons }) => JSON.stringify({ app: APP, version: VERSION, exportedAt: new Date().toISOString(), data: { broken, lessons } }, null, 2);

/** Trả về {data} đã làm sạch, hoặc {error} bằng tiếng Việt. */
export function parse(text) {
  let x;
  try { x = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { return { error: 'File này bị hỏng hoặc không phải file tiến độ. Hãy tải lại file từ máy cũ.' }; }
  if (!isObj(x) || x.app !== APP) return { error: 'Đây không phải file tiến độ của trang này. File đúng thường có tên bắt đầu bằng nghi-roi-code.' };
  if (Number.isInteger(x.version) && x.version > VERSION) return { error: 'File được tạo từ phiên bản mới hơn. Hãy tải lại trang rồi nhập lại.' };
  if (x.version !== VERSION || !isObj(x.data) || !isObj(x.data.broken) || !isObj(x.data.lessons)) return { error: 'File thiếu dữ liệu. Hãy tải lại file từ máy cũ.' };
  const data = clean(x.data);
  return hasProgress(data) ? { data } : { error: 'File không có tiến độ nào để nhập.' };
}
/** Các chương trình trong một thử thách (thu-thach-0-1, ...) không đếm riêng. */
/** Ví dụ: "3 màn đã bẻ và 1 bài học". */
export function summary(s) {
  return `${Object.keys(s.broken).length} màn đã bẻ và ${Object.entries(s.lessons).filter(([id, l]) => started(l) && !/^thu-thach-\d+-\d+$/.test(id)).length} bài học`;
}
