// Chạy một chương trình đã biên dịch với một input. Luồng chính sẽ tắt worker này nếu quá giờ.
class Exit { constructor(c) { this.code = c; } }
const MAX_OUT = 4 << 20;
self.onmessage = async ({ data: { module, stdin } }) => {
  const input = new TextEncoder().encode(stdin);
  let pos = 0, mem, outLen = 0, err = '';
  const out = [], view = () => new DataView(mem.buffer);
  const real = {
    fd_read(fd, iovs, n, ret) {
      const v = view(); let total = 0;
      if (fd !== 0) return 8;
      for (let i = 0; i < n; i++) {
        const p = v.getUint32(iovs + 8 * i, true), len = v.getUint32(iovs + 8 * i + 4, true);
        const part = input.subarray(pos, pos + len);
        new Uint8Array(mem.buffer, p, part.length).set(part);
        pos += part.length; total += part.length;
        if (part.length < len) break;
      }
      v.setUint32(ret, total, true); return 0;
    },
    fd_write(fd, iovs, n, ret) {
      const v = view(); let total = 0;
      for (let i = 0; i < n; i++) {
        const p = v.getUint32(iovs + 8 * i, true), len = v.getUint32(iovs + 8 * i + 4, true);
        const b = new Uint8Array(mem.buffer, p, len).slice();
        if (fd === 2) { if (err.length < 4000) err += new TextDecoder().decode(b); }
        else { outLen += len; if (outLen > MAX_OUT) throw new Exit('output'); out.push(b); }
        total += len;
      }
      v.setUint32(ret, total, true); return 0;
    },
    fd_fdstat_get(fd, p) { if (fd > 2) return 8; const v = view(); for (let i = 0; i < 24; i++) v.setUint8(p + i, 0); v.setUint8(p, 2); v.setBigUint64(p + 8, 0xffffffffn, true); return 0; },
    fd_prestat_get: () => 8, fd_prestat_dir_name: () => 8, fd_close: () => 0, fd_seek: () => 70,
    environ_sizes_get(a, b) { const v = view(); v.setUint32(a, 0, true); v.setUint32(b, 0, true); return 0; }, environ_get: () => 0,
    args_sizes_get(a, b) { const v = view(); v.setUint32(a, 0, true); v.setUint32(b, 0, true); return 0; }, args_get: () => 0,
    clock_time_get(id, prec, p) { view().setBigUint64(p, BigInt(Math.round((performance.timeOrigin + performance.now()) * 1e6)), true); return 0; },
    clock_res_get(id, p) { view().setBigUint64(p, 1000000n, true); return 0; },
    random_get(p, n) { crypto.getRandomValues(new Uint8Array(mem.buffer, p, Math.min(n, 65536))); return 0; },
    proc_exit(c) { throw new Exit(c); }
  };
  const wasi = new Proxy(real, { get: (o, k) => o[k] || (() => 52), has: () => true });
  let status = 'ok', reason = '', t0 = performance.now();
  try {
    const inst = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: wasi });
    mem = inst.exports.memory;
    postMessage({ type: 'start' });
    t0 = performance.now();
    inst.exports._start();
  } catch (e) {
    if (e instanceof Exit) { if (e.code === 'output') { status = 're'; reason = 'output'; } else if (e.code !== 0) { status = 're'; reason = 'exit ' + e.code; } }
    else { status = 're'; reason = String(e.message || e); }
  }
  const ms = performance.now() - t0, all = new Uint8Array(out.reduce((s, b) => s + b.length, 0));
  let o = 0; for (const b of out) { all.set(b, o); o += b.length; }
  postMessage({ type: 'end', status, reason, ms, stdout: new TextDecoder().decode(all), stderr: err });
};
