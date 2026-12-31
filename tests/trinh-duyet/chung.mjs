// Phần dùng chung. Mọi test tự hỏng nếu trang có lỗi JavaScript, thiếu file, hoặc gọi ra ngoài.
import { test as base, expect } from '@playwright/test';
export { expect };
export const BAI = 'doan-con-tong-k', TRANG_BAI = `bai-hoc.html?id=${BAI}`;
export const V1 = 'nghi-roi-code-v1', V2 = 'nghi-roi-code-v2';

export const test = base.extend({
  loi: [async ({ page, baseURL }, use) => {
    const loi = [], origin = new URL(baseURL).origin;
    page.on('pageerror', e => loi.push('Lỗi JavaScript: ' + e.message));
    page.on('response', r => { if (r.status() >= 400) loi.push(`${r.status()} ${r.url()}`); });
    page.on('request', r => { if (/^http/.test(r.url()) && new URL(r.url()).origin !== origin) loi.push('Gọi ra ngoài: ' + r.url()); });
    await use(loi);
    expect(loi).toEqual([]);
  }, { auto: true }]
});

/** Đặt localStorage trước khi mở trang. Giá trị là chuỗi thô hoặc object. */
export async function datTienDo(page, data) {
  await page.goto('css/style.css'); // cùng nguồn nhưng không chạy mã của trang
  await page.evaluate(d => { for (const [k, v] of Object.entries(d)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, data);
}
export const doc = (page, key) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
export const baiV2 = (gate, code = null, id = BAI) => ({ [V2]: { broken: {}, lessons: { [id]: { gate, code, note: '', done: false } } } });
export const nop = page => page.getByRole('button', { name: 'Nộp bài', exact: true });
