import fs from 'fs'; import zlib from 'zlib';
import { MeshoptEncoder } from 'meshoptimizer';
await MeshoptEncoder.ready;
const [,, inp, out] = process.argv;
const buf = fs.readFileSync(inp); const hl = buf.readUInt32LE(0);
const H = JSON.parse(buf.subarray(4, 4 + hl).toString()); const base = 4 + hl;
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
const parts = []; const header = []; let off = 0;
for (const e of H) {
  const pos = new Uint16Array(ab, base + e.pos, e.n * 3);
  let idx = e.it === 16 ? Uint32Array.from(new Uint16Array(ab, base + e.idx, e.i)) : new Uint32Array(ab.slice(base + e.idx, base + e.idx + e.i * 4));
  const ao = e.ao != null ? new Uint8Array(ab, base + e.ao, e.n) : null, reg = e.reg != null ? new Uint8Array(ab, base + e.reg, e.n) : null;
  const [remap, uniq] = MeshoptEncoder.reorderMesh(idx, true, true);
  const v = new Uint16Array(uniq * 4); const a = new Uint8Array(uniq * 4);
  for (let i = 0; i < e.n; i++) { const r = remap[i]; if (r === 0xffffffff) continue; v[r * 4] = pos[i * 3] & 0xFFF8; v[r * 4 + 1] = pos[i * 3 + 1] & 0xFFF8; v[r * 4 + 2] = pos[i * 3 + 2] & 0xFFF8; if (ao) a[r * 4] = ao[i]; if (reg) a[r * 4 + 1] = reg[i]; }
  const ev = MeshoptEncoder.encodeVertexBuffer(new Uint8Array(v.buffer), uniq, 8);
  const ei = MeshoptEncoder.encodeIndexBuffer(new Uint8Array(idx.buffer), idx.length, 4);
  const ent = { name: e.name, n: uniq, i: idx.length, lo: e.lo, sc: e.sc, v: [off, ev.length] }; parts.push(ev); off += ev.length;
  ent.x = [off, ei.length]; parts.push(ei); off += ei.length;
  if (ao || reg) { const ea = MeshoptEncoder.encodeVertexBuffer(a, uniq, 4); ent.a = [off, ea.length]; parts.push(ea); off += ea.length; }
  header.push(ent);
}
const hj = Buffer.from(JSON.stringify(header)); const hb = Buffer.alloc(4); hb.writeUInt32LE(hj.length);
const all = Buffer.concat([hb, hj, ...parts.map(p => Buffer.from(p))]);
fs.writeFileSync(out, all);
console.log(out, all.length, 'gz', zlib.gzipSync(all, { level: 9 }).length);
