import { defineConfig, devices } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Trên macOS, Firefox luôn ghi vào ~/Library và không khởi động được nếu bị chặn. Cho nó một thư mục home tạm.
const nhaFirefox = join(tmpdir(), 'nrc-firefox');
if (process.platform === 'darwin') for (const d of ['Application Support', 'Caches']) mkdirSync(join(nhaFirefox, 'Library', d), { recursive: true });
const envFirefox = process.platform === 'darwin' ? { env: { ...process.env, CFFIXED_USER_HOME: nhaFirefox } } : {};

const port = Number(process.env.PORT) || 4173;
export default defineConfig({
  testDir: 'tests/trinh-duyet',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 3, // nhiều hơn có thể làm máy chậm và gây quá giờ giả
  retries: 0, // không chạy lại, để không che lỗi chập chờn
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${port}/cp/`, actionTimeout: 10_000, trace: 'retain-on-failure' },
  webServer: { command: 'node tests/may-chu.mjs', url: `http://127.0.0.1:${port}/cp/`, env: { PORT: String(port) }, reuseExistingServer: false, timeout: 10_000 },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], launchOptions: envFirefox } }
  ]
});
