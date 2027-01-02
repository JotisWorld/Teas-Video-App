// Fließend verbinden, für die Teas Video App: berechnet die Bewegung zwischen zwei ähnlichen Bildern.
// Modell: RIFE 4.25 (github.com/hzwer/Practical-RIFE, MIT), als ONNX-Datei aus @bvdmitri/webtween (MIT).
// Rechner: onnxruntime-web (MIT). Alles läuft auf dem eigenen Gerät, kein Bild wird verschickt.
// In Claude liegen die Dateien neben der App, im Internet kommen sie von jsDelivr.
const CDN = 'https://cdn.jsdelivr.net/npm/', ORT = CDN + 'onnxruntime-web@1.31.1/dist/';
let ort, sitzung, gpu = false;
const at = n => new URL('fluss/' + n, import.meta.url).href;

async function hole(u, melde) {
  let lager; try { lager = await caches.open('fluss-1'); const h = await lager.match(u); if (h) { const b = await h.arrayBuffer(); melde(b.byteLength); return b } } catch { lager = null }
  const r = await fetch(u); if (!r.ok) throw Error('Datei fehlt: ' + r.status);
  const le = r.body.getReader(), T = []; for (;;) { const { done, value } = await le.read(); if (done) break; T.push(value); melde(value.length) }
  const b = await new Blob(T).arrayBuffer(); try { await lager?.put(u, new Response(b.slice(0))) } catch {} return b;
}
async function start(eigen) {
  let da = 0; const melde = n => postMessage({ art: 'laden', p: (da += n) / 51.6e6 });
  const [wasm, modell] = await Promise.all([hole(eigen ? at('ort.wasm') : ORT + 'ort-wasm-simd-threaded.asyncify.wasm', melde), hole(eigen ? at('rife.wasm') : CDN + '@bvdmitri/webtween@0.2.1/models/rife-4.25-fp32.onnx', melde)]);
  ort = await import(eigen ? at('ort.mjs') : ORT + 'ort.webgpu.bundle.min.mjs');
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = wasm; ort.env.logLevel = 'error';
  const M = new Uint8Array(modell);
  if (navigator.gpu) try {
    const g = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (g && !g.info?.isFallbackAdapter) { sitzung = await ort.InferenceSession.create(M, { executionProviders: ['webgpu'] }); gpu = await probe(); if (!gpu) { await sitzung.release(); sitzung = null } }
  } catch (e) { console.warn('Grafikkarte geht nicht', e); sitzung = null; gpu = false }
  sitzung ??= await ort.InferenceSession.create(M, { executionProviders: ['wasm'] });
  postMessage({ art: 'bereit', gpu });
}
/* Rechnet die Grafikkarte richtig? Zwei gleiche Bilder müssen wieder dasselbe Bild ergeben. */
async function probe() {
  const w = 128, h = 128, px = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { px[i * 4] = i % w * 2; px[i * 4 + 1] = (i / w | 0) * 2; px[i * 4 + 2] = (i % w ^ i / w) & 64 ? 200 : 60; px[i * 4 + 3] = 255 }
  const o = await zwischen(flaechen(px, w, h), flaechen(px, w, h), .5, w, h); let f = 0; for (let i = 0; i < o.length; i++) f += Math.abs(o[i] - px[i]); return f / o.length < 8;
}
/* Bild in drei Farbflächen legen, Seiten auf ein Vielfaches von 64 auffüllen */
function flaechen(px, w, h) {
  const W = Math.ceil(w / 64) * 64, H = Math.ceil(h / 64) * 64, n = W * H, d = new Float32Array(n * 3);
  for (let y = 0; y < H; y++) { const sy = Math.min(h - 1, y) * w; for (let x = 0; x < W; x++) { const s = (sy + Math.min(w - 1, x)) * 4, z = y * W + x; d[z] = px[s] / 255; d[z + n] = px[s + 1] / 255; d[z + 2 * n] = px[s + 2] / 255 } }
  return new ort.Tensor('float32', d, [1, 3, H, W]);
}
async function zwischen(a, b, t, w, h) {
  const r = await sitzung.run({ img0: a, img1: b, timestep: new ort.Tensor('float32', new Float32Array([t]), [1]) }), T = r.output, d = await T.getData(), [, , H, W] = T.dims, n = W * H, o = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = y * W + x, z = (y * w + x) * 4; o[z] = d[s] * 255; o[z + 1] = d[s + n] * 255; o[z + 2] = d[s + 2 * n] * 255; o[z + 3] = 255 }
  T.dispose(); return o;
}
onmessage = async e => {
  const m = e.data;
  try {
    if (m.art == 'start') return await start(m.eigen);
    if (m.art == 'paar') { const a = flaechen(m.a, m.w, m.h), b = flaechen(m.b, m.w, m.h); for (let i = 1; i <= m.k; i++) { const o = await zwischen(a, b, i / (m.k + 1), m.w, m.h); postMessage({ art: 'bild', i, o }, [o.buffer]) } a.dispose(); b.dispose(); postMessage({ art: 'paarfertig' }) }
  } catch (x) { console.error(x); postMessage({ art: 'fehler', text: String(x?.message || x) }) }
};
