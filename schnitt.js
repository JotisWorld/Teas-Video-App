// Schnell schneiden ohne Qualitätsverlust, für die Teas Video App. Eigener Code, keine fremden Bausteine.
// Die Bilder und der Ton werden nicht neu berechnet, sondern genau so übernommen, wie die Kamera sie gespeichert hat.
// Ein Schnitt kann deshalb nur an einem vollständigen Bild (Schlüsselbild) anfangen.
const nein = t => { throw Object.assign(Error(t), { klar: true }) };
const KEINS = 'Das geht nur mit normalen MP4- und MOV-Videos. Nimm für dieses Video bitte den Knopf „3. Video speichern“.';
const typ = (d, o) => String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3));

/* Kästchen einer MP4-Datei lesen */
function* kasten(d, von, bis) {
  for (let o = von; o + 8 <= bis;) {
    let n = d.getUint32(o), k = 8; if (n == 1) { n = Number(d.getBigUint64(o + 8)); k = 16 } else if (!n) n = bis - o;
    if (n < k || o + n > bis) return; yield { t: typ(d, o + 4), o, i: o + k, e: o + n }; o += n;
  }
}
const finde = (d, b, ...w) => { for (const t of w) { b = b && [...kasten(d, b.i, b.e)].find(x => x.t == t) } return b };

export async function lies(datei) {
  let o = 0, moov = null, ftyp = null;
  while (o + 8 <= datei.size) {
    const h = new DataView(await datei.slice(o, o + 16).arrayBuffer()); let n = h.getUint32(0); const t = typ(h, 4);
    if (n == 1 && h.byteLength == 16) n = Number(h.getBigUint64(8)); else if (!n) n = datei.size - o; if (n < 8) break;
    if (t == 'ftyp') ftyp = await datei.slice(o, o + n).arrayBuffer(); if (t == 'moov') { if (n > 2e8) nein(KEINS); moov = await datei.slice(o, o + n).arrayBuffer() }
    if (t == 'moof' || !/^[\x20-\x7e©]{4}$/.test(t)) nein(KEINS); o += n;
  }
  if (!moov) nein(KEINS);
  const d = new DataView(moov), M = { i: 8, e: d.byteLength }; if (finde(d, M, 'mvex')) nein(KEINS);
  const mvhd = finde(d, M, 'mvhd'), mts = d.getUint32(mvhd.i + (d.getUint8(mvhd.i) ? 20 : 12)), spuren = [];
  for (const tr of kasten(d, M.i, M.e)) {
    if (tr.t != 'trak') continue; const md = finde(d, tr, 'mdia'), hd = finde(d, md, 'hdlr'), art = hd && typ(d, hd.i + 8); if (art != 'vide' && art != 'soun') continue;
    const mh = finde(d, md, 'mdhd'), ts = d.getUint32(mh.i + (d.getUint8(mh.i) ? 20 : 12)), st = finde(d, md, 'minf', 'stbl'), B = {}; for (const b of kasten(d, st.i, st.e)) B[b.t] = b;
    const U = (b, k) => d.getUint32(b.i + 4 + k * 4), fest = U(B.stsz, 0), N = U(B.stsz, 1); if (!N) continue; if (N > 4e6) nein(KEINS);
    const gr = new Uint32Array(N), wo = new Float64Array(N), dt = new Float64Array(N), dl = new Uint32Array(N), ct = new Int32Array(N), ds = new Uint16Array(N).fill(1);
    for (let i = 0; i < N; i++) gr[i] = fest || U(B.stsz, 2 + i);
    { let i = 0, z = 0; for (let k = 0, n = U(B.stts, 0); k < n; k++) for (let c = U(B.stts, 1 + 2 * k), x = U(B.stts, 2 + 2 * k); c-- && i < N; i++) { dt[i] = z; dl[i] = x; z += x } }
    if (B.ctts) { let i = 0; for (let k = 0, n = U(B.ctts, 0); k < n; k++) for (let c = U(B.ctts, 1 + 2 * k), x = d.getInt32(B.ctts.i + 12 + 8 * k); c-- && i < N; i++) ct[i] = x }
    const co = B.co64 || B.stco, C = U(co, 0), R = U(B.stsc, 0); let i = 0;
    for (let c = 0, r = 0; c < C; c++) { while (r + 1 < R && U(B.stsc, 1 + 3 * (r + 1)) <= c + 1) r++; let p = B.co64 ? Number(d.getBigUint64(co.i + 8 + 8 * c)) : U(co, 1 + c); for (let k = U(B.stsc, 2 + 3 * r); k-- && i < N; i++) { wo[i] = p; p += gr[i]; ds[i] = U(B.stsc, 3 + 3 * r) } }
    if (i < N) nein(KEINS);
    let key = null; if (B.stss) { key = new Uint8Array(N); for (let k = 0, n = U(B.stss, 0); k < n; k++) key[U(B.stss, 1 + k) - 1] = 1 }
    let leer = 0, mt = 0; const el = finde(d, tr, 'edts', 'elst'); if (el) { const v = d.getUint8(el.i), n = U(el, 0), L = v ? 20 : 12; let echt = 0; for (let k = 0; k < n; k++) { const p = el.i + 8 + k * L, du = v ? Number(d.getBigUint64(p)) : d.getUint32(p), m = v ? Number(d.getBigInt64(p + 8)) : d.getInt32(p + 4); if (m < 0) leer += du / mts; else if (!echt++) mt = m } if (echt > 1) nein(KEINS) }
    // Zeit, zu der man ein Bild im Original sieht
    const zeit = k => (dt[k] + ct[k] - mt) / ts + leer; spuren.push({ art, tr, ts, N, gr, wo, dt, dl, ct, ds, key, zeit, st });
  }
  const V = spuren.filter(s => s.art == 'vide'); if (!V.length) nein(KEINS);
  const v = V.sort((a, b) => b.N - a.N)[0], a = spuren.find(s => s.art == 'soun') || null;
  const keys = []; for (let i = 0; i < v.N; i++) if (!v.key || v.key[i]) keys.push({ i, t: v.zeit(i) });
  return { datei, d, ftyp, mts, M, v, a, keys };
}

/* Wo fängt ein Stück wirklich an? */
export function anfang(Q, t, spaeter) {
  let k = Q.keys[0]; for (const x of Q.keys) { if (x.t <= t + .02) k = x; else { if (spaeter && t - k.t > .05) k = x; break } } return k;
}

/* Kästchen schreiben */
const ALT = new TextEncoder();
function box(t, ...teile) { const T = teile.flat().map(x => x instanceof Uint8Array ? x : new Uint8Array(x)), n = 8 + T.reduce((a, x) => a + x.length, 0), o = new Uint8Array(n); new DataView(o.buffer).setUint32(0, n); o.set(ALT.encode(t), 4); let p = 8; for (const x of T) { o.set(x, p); p += x.length } return o }
const u32 = (...z) => { const o = new Uint8Array(z.length * 4), d = new DataView(o.buffer); z.forEach((x, i) => d.setUint32(i * 4, x < 0 ? x + 2 ** 32 : x)); return o };
const reihe = (a, f) => { const o = []; for (const i of a) { const x = f(i), l = o.length; if (l && o[l - 1] === x) o[l - 2]++; else o.push(1, x) } return o };

/* Stücke zusammensetzen: [{von,bis}] in Sekunden */
export function schneide(Q, stuecke, { spaeter = false, ohneTon = false } = {}) {
  const { d, v, a: ton, mts } = Q, a = ohneTon ? null : ton, vi = [], ai = []; let vz = 0, az = 0, stille = 0; const echt = [], lang = new Map(), VL = i => lang.get(i) ?? v.dl[i];
  for (const s of stuecke) {
    const k = anfang(Q, s.von, spaeter); let e = k.i; for (let i = k.i; i < v.N; i++) { if (v.zeit(i) < s.bis - .001) e = i; if (v.dt[i] / v.ts > v.dt[k.i] / v.ts + (s.bis - k.t) + 3) break }
    if (spaeter && k.t >= s.bis) nein('Das Stück ist zu kurz. Stell „Lieber etwas früher“ ein.');
    // Bilder, die noch zum Stück davor gehören, weglassen, sonst gäbe es an der Naht Bildfehler
    let nach = k.i + 1, mehr = v.dl[k.i]; while (nach <= e && v.zeit(nach) < k.t - .0001) mehr += v.dl[nach++]; lang.set(k.i, mehr); vi.push(k.i); vz += mehr;
    for (let i = nach; i <= e; i++) { vi.push(i); vz += v.dl[i] } echt.push({ von: k.t, bis: k.t + (v.dt[e] + v.dl[e] - v.dt[k.i]) / v.ts });
    if (a) { let i = 0; while (i < a.N && a.zeit(i) + a.dl[i] / a.ts / 2 < k.t) i++; if (!ai.length && i < a.N && a.zeit(i) - k.t > .05) { stille = a.zeit(i) - k.t; az = stille * a.ts } while (i < a.N && (az + a.dl[i] / 2) / a.ts < vz / v.ts) { ai.push(i); az += a.dl[i++] } }
  }
  const S = [[v, vi, vz, VL]]; if (a && ai.length) S.push([a, ai, ai.reduce((z, i) => z + a.dl[i], 0), i => a.dl[i]]);
  // Bild und Ton in kleinen Gruppen abwechselnd ablegen, damit das Video überall flüssig läuft
  const gr = S.map(([s, I, , dl], n) => { const G = []; let z = n ? stille * s.ts : 0, g = null; for (const i of I) { const q = Math.floor(z / s.ts * 2); if (!g || g.q != q || g.ds != s.ds[i]) G.push(g = { s, q, ds: s.ds[i], I: [], t: z / s.ts }); g.I.push(i); z += dl(i) } return G });
  const alle = gr.flat().sort((x, y) => x.t - y.t), teile = []; let p = 0, sv = -1, sb = -1;
  for (const g of alle) { g.p = p; for (const i of g.I) { const o = g.s.wo[i], n = g.s.gr[i]; if (o != sb) { if (sv >= 0) teile.push([sv, sb]); sv = o } sb = o + n; p += n } } if (sv >= 0) teile.push([sv, sb]);
  const roh = (b) => new Uint8Array(d.buffer.slice(b.o, b.e)), dauer = Math.round(vz / v.ts * mts);
  const neuZeit = (b, wert, o0, o1) => { const x = roh(b), y = new DataView(x.buffer), k = b.i - b.o; if (y.getUint8(k)) y.setBigUint64(k + o1, BigInt(wert)); else y.setUint32(k + o0, wert); return x };
  const bau = off => {
    const aus = []; for (const b of kasten(d, Q.M.i, Q.M.e)) if (b.t == 'mvhd') aus.push(neuZeit(b, dauer, 16, 24));
    S.forEach(([s, I, z, dl], n) => {
      const G = gr[n], stbl = [], U = Math.round(z / s.ts * mts);
      for (const b of kasten(d, s.st.i, s.st.e)) if (b.t == 'stsd') stbl.push(roh(b));
      const tt = reihe(I, dl); stbl.push(box('stts', u32(0, tt.length / 2, ...tt)));
      if (I.some(i => s.ct[i])) { const c = reihe(I, i => s.ct[i]); stbl.push(box('ctts', u32(I.some(i => s.ct[i] < 0) ? 0x1000000 : 0, c.length / 2, ...c))) }
      if (s.key) { const k = []; I.forEach((i, j) => s.key[i] && k.push(j + 1)); stbl.push(box('stss', u32(0, k.length, ...k))) }
      const sc = []; G.forEach((g, j) => { const l = sc.length; if (!l || sc[l - 2] != g.I.length || sc[l - 1] != g.ds) sc.push(j + 1, g.I.length, g.ds) }); stbl.push(box('stsc', u32(0, sc.length / 3, ...sc)));
      const gz = new Uint8Array(12 + I.length * 4), gd = new DataView(gz.buffer); gd.setUint32(8, I.length); I.forEach((i, j) => gd.setUint32(12 + j * 4, s.gr[i])); stbl.push(box('stsz', gz));
      stbl.push(box('co64', u32(0, G.length, ...G.flatMap(g => { const x = g.p + off; return [Math.floor(x / 2 ** 32), x % 2 ** 32] }))));
      const mdia = finde(d, s.tr, 'mdia'), minf = finde(d, mdia, 'minf');
      const M2 = [...kasten(d, minf.i, minf.e)].filter(b => b.t != 'stbl').map(roh), D2 = [...kasten(d, mdia.i, mdia.e)].filter(b => b.t != 'minf').map(b => b.t == 'mdhd' ? neuZeit(b, z, 16, 24) : roh(b));
      aus.push(box('trak', neuZeit(finde(d, s.tr, 'tkhd'), U + (n ? Math.round(stille * mts) : 0), 20, 28), box('edts', box('elst', n && stille ? u32(0, 2, Math.round(stille * mts), -1, 0x10000, U, 0, 0x10000) : u32(0, 1, U, n ? 0 : s.ct[I[0]], 0x10000))), box('mdia', D2, box('minf', M2, box('stbl', stbl)))));
    }); return box('moov', aus);
  };
  const ft = Q.ftyp ? new Uint8Array(Q.ftyp) : box('ftyp', ALT.encode('isom'), u32(512), ALT.encode('isomiso2mp41')), L = bau(0).length, mdat = new Uint8Array(16), y = new DataView(mdat.buffer); y.setUint32(0, 1); mdat.set(ALT.encode('mdat'), 4); y.setBigUint64(8, BigInt(p + 16));
  const qt = Q.ftyp && typ(new DataView(Q.ftyp), 8) == 'qt  ';
  return { blob: new Blob([ft, bau(ft.length + L + 16), mdat, ...teile.map(([x, z]) => Q.datei.slice(x, z))], { type: qt ? 'video/quicktime' : 'video/mp4' }), ext: qt ? 'mov' : 'mp4', dauer: vz / v.ts, echt, tonda: !!(a && ai.length) };
}
