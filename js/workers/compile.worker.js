// Biên dịch C++ -> WebAssembly ngay trong trình duyệt (Clang của dự án YoWASP).
const BASE = new URL('../../vendor/clang/', import.meta.url).href;
const PACKED = { 'llvm.core.wasm': 'application/wasm', 'llvm-resources.tar': 'application/x-tar' };
const CACHE = 'nrc-clang-22.0.0-git20695-13';
const TOTAL = 27e6; // ước lượng để vẽ thanh tiến độ
let got = 0;
const realFetch = self.fetch.bind(self);

async function packed(name) {
  const url = BASE + name + '.bin';
  let cache = null, resp = null;
  try { cache = await caches.open(CACHE); resp = await cache.match(url); } catch {}
  if (!resp) {
    resp = await realFetch(url);
    if (!resp.ok) throw new Error('Không tải được ' + name + ' (HTTP ' + resp.status + ')');
    if (cache) { try { await cache.put(url, resp.clone()); } catch {} }
  }
  const count = new TransformStream({ transform(c, ctl) {
    got += c.byteLength;
    postMessage({ type: 'progress', value: Math.min(0.99, got / TOTAL) });
    ctl.enqueue(c);
  } });
  const body = resp.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip'));
  return new Response(body, { headers: { 'Content-Type': PACKED[name] } });
}
self.fetch = (input, init) => {
  const url = typeof input === 'string' ? input : input.href || input.url;
  const name = url.split('/').pop();
  return PACKED[name] ? packed(name) : realFetch(input, init);
};

const BITS = '#pragma once\n' + ('algorithm array bitset cassert cctype chrono climits cmath cstdint cstdio cstdlib cstring ' +
  'deque functional iomanip iostream iterator limits list map memory numeric queue random set sstream stack string tuple ' +
  'type_traits unordered_map unordered_set utility vector').split(' ').map(h => `#include <${h}>\n`).join('');
const FLAGS = ['-O1', '-std=c++17', '-fno-exceptions', '-I.', '-fno-color-diagnostics', '-Wuninitialized', '-Wsometimes-uninitialized', '-Wempty-body',
  '-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST',
  '-Wl,-z,stack-size=16777216', '-Wl,--stack-first', '-Wl,--max-memory=268435456'];
const OVERFLOW = ['-fsanitize=signed-integer-overflow,implicit-signed-integer-truncation', '-fsanitize-trap=all'];

let clang;
self.onmessage = async ({ data: { id, source, overflow } }) => {
  const dec = new TextDecoder();
  let log = '';
  try {
    clang ??= await import(BASE + 'bundle.js');
    const out = await clang.runClang(
      ['clang++', ...FLAGS, ...(overflow ? OVERFLOW : []), 'main.cpp', '-o', 'main.wasm'],
      { 'main.cpp': source, bits: { 'stdc++.h': BITS } },
      { stderr: b => { if (b) log += dec.decode(b, { stream: true }); }, stdout: () => {} });
    postMessage({ type: 'done', id, ok: true, wasm: out['main.wasm'], log });
  } catch (e) {
    // Có dòng "error:" là lỗi trong code; không có là lỗi tải hoặc lỗi trình biên dịch.
    postMessage({ type: 'done', id, ok: false, log, internal: /error:/.test(log) ? null : String(e && e.message || e) });
  }
};
