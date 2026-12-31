import { fmt } from '../dom.js';
// Đọc dãy số nguyên từ ô nhập của học sinh.
export const nums = s => { const t = s.trim().split(/[\s,;]+/).filter(Boolean); return t.every(x => /^-?\d+$/.test(x)) ? t.map(Number) : null; };
/** Trả về mảng số, hoặc chuỗi báo lỗi. */
export function list(s, { min = 1, max, lo, hi }) {
  const a = nums(s);
  if (!a) return 'Chỉ nhập số nguyên, cách nhau bằng dấu cách.';
  if (a.length < min || a.length > max) return `Cần từ ${min} đến ${max} số.`;
  if (a.some(x => x < lo || x > hi)) return `Mỗi số phải nằm trong khoảng ${fmt(lo)} đến ${fmt(hi)}.`;
  return a;
}
