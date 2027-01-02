// Figur bewegen, für die Teas Video App: Gag-Videos aus EINEM Foto: Mund auf und zu, Gesicht verziehen, Arm, Kopf, Bein oder Schwanz schwingen.
// Eigener Code, ohne fremde Bausteine. Das Foto liegt auf einem feinen Gitter, das die Grafikkarte verbiegt. Nichts wird verschickt.
window.LEBEN = (() => {
  // g: Winkel, lag: wie weit das Ende hinterherhinkt, in/aus: Breite des Körperteils und weicher Rand (Anteil der Länge), takt: Schwünge je Sekunde
  const ART = {
    mund: { n: 'Mund auf und zu', f: 1, g: 33, lag: 0, in: .8, aus: 0, takt: 1.1, s0: 0, s1: 0, a: 'die Mitte vom Mund', b: 'das Kinn, ganz unten' },
    gesicht: { n: 'Gesicht verziehen', f: 2, g: 26, lag: 0, in: 1.5, aus: 0, takt: .5, s0: 0, s1: 0, a: 'die Nase', b: 'das Kinn, ganz unten' },
    arm: { n: 'Arm', g: 15, lag: .5, in: .2, aus: .3, takt: .8, s0: .02, s1: .3, a: 'die Schulter', b: 'die Hand' },
    kopf: { n: 'Kopf', g: 8, lag: .15, in: .62, aus: .45, takt: .45, s0: -.05, s1: .4, a: 'den Hals', b: 'ganz oben auf den Kopf' },
    bein: { n: 'Bein', g: 11, lag: .35, in: .2, aus: .3, takt: .6, s0: .02, s1: .35, a: 'die Hüfte', b: 'den Fuß' },
    schwanz: { n: 'Schwanz', g: 20, lag: 1.3, in: .2, aus: .35, takt: .7, s0: 0, s1: .6, a: 'den Anfang vom Schwanz, am Körper', b: 'die Spitze vom Schwanz' }
  }, KRAFT = { wenig: .55, mittel: 1, viel: 1.6 }, BREIT = { schmal: .6, mittel: 1, breit: 1.6 }, TEMPO = { langsam: .6, mittel: 1, schnell: 1.7 }, MAX = 6, N = 150;
  const VS = `precision highp float;attribute vec2 p;uniform vec2 r;uniform float t;uniform vec4 L[${MAX}],F[${MAX}],Q[${MAX}];varying vec2 u;
  void main(){u=p;vec2 x=p*r,d=vec2(0.);float m=0.,R=smoothstep(0.,.06,min(min(x.x,r.x-x.x),min(x.y,r.y-x.y)));
  for(int i=0;i<${MAX};i++){vec2 a=L[i].xy*r,b=L[i].zw*r,v=b-a;float l=length(v);if(l<.0001||Q[i].w>.5)continue;
    vec2 q=x-a;float s=dot(q,v)/(l*l),k=clamp(s,0.,1.18),e=length(q-v*k)/l;
    float w=(1.-smoothstep(F[i].x,F[i].x+F[i].y,e))*smoothstep(Q[i].x,Q[i].y,s)*R;
    float n=Q[i].z*w*sin(6.28318*F[i].w*t-F[i].z*clamp(s,0.,1.2))*min(1.,t*2.5);
    d+=vec2(q.x*cos(n)-q.y*sin(n),q.x*sin(n)+q.y*cos(n))-q;m=max(m,w);}
  vec2 o=(x+d)/r;gl_Position=vec4(o.x*2.-1.,1.-o.y*2.,.9-m*1.8,1.);}`;
  const FS = `precision highp float;uniform sampler2D b;uniform vec2 r;uniform float t;uniform vec4 L[${MAX}],F[${MAX}],Q[${MAX}];varying vec2 u;
  void main(){vec2 x=u*r;vec3 i0=vec3(0.);float auf=0.;
  for(int i=0;i<${MAX};i++){if(Q[i].w<.5)continue;vec2 a=L[i].xy*r,v=L[i].zw*r-a;float l=length(v);if(l<.0001)continue;v/=l;vec2 q=(x-a)/l;float T=6.28318*F[i].w*t;
    if(Q[i].w<1.5){float s=dot(q,v),e=dot(q,vec2(-v.y,v.x))/F[i].x,h=Q[i].z*(.5-.5*cos(T))*max(0.,1.-e*e);
      if(s>0.&&h>.001){float k=smoothstep(0.,.03,s)*(1.-smoothstep(h-.03,h,s));if(s<h){auf=k*smoothstep(0.,.08,h);i0=s<h*.24?vec3(.97,.95,.9):s>h*.66?vec3(.86,.33,.38):vec3(.27,.04,.08);s=s<h*.5?0.:.001;}else s-=h*(1.-smoothstep(1.1+h,1.7+h*3.,s));x=a+(v*s+vec2(-v.y,v.x)*e*F[i].x)*l;}}
    else{float d=length(q)/F[i].x;if(d<1.){float f=(1.-d*d);f*=f;float n=Q[i].z*sin(T)*f,z=Q[i].z*sin(T*1.7)*f;q=vec2(q.x*cos(n)-q.y*sin(n),q.x*sin(n)+q.y*cos(n));q*=vec2(1.-z*.9,1.+z*.7);x=a+q*l;}}}
  vec4 c=texture2D(b,x/r);if(c.a<.02)discard;gl_FragColor=vec4(mix(c.rgb,i0*c.a,auf),c.a);}`;
  let c, g, P, U, zahl, tex = new WeakMap, kaputt = false;
  function auf() {
    c = document.createElement('canvas'); g = c.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!g) { kaputt = true; return }
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); g = null; tex = new WeakMap });
    const S = (t, q) => { const s = g.createShader(t); g.shaderSource(s, q); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) throw Error(g.getShaderInfoLog(s)); return s };
    P = g.createProgram(); g.attachShader(P, S(g.VERTEX_SHADER, VS)); g.attachShader(P, S(g.FRAGMENT_SHADER, FS)); g.linkProgram(P); g.useProgram(P);
    U = Object.fromEntries(['r', 't', 'L', 'F', 'Q'].map(n => [n, g.getUniformLocation(P, n)]));
    const V = new Float32Array((N + 1) * (N + 1) * 2), I = new Uint16Array(N * N * 6); let i = 0;
    for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { V[i++] = x / N; V[i++] = y / N }
    i = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = y * (N + 1) + x, b = a + N + 1; I.set([a, a + 1, b, a + 1, b + 1, b], i); i += 6 }
    zahl = i; g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, V, g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, I, g.STATIC_DRAW);
    const p = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(p); g.vertexAttribPointer(p, 2, g.FLOAT, false, 0, 0); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  }
  function bild(im) {
    let t = tex.get(im); if (t) { g.bindTexture(g.TEXTURE_2D, t); return }
    t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); tex.set(im, t);
  }
  /* Ein Bild zur Zeit t. Ohne Grafikkarte kommt das Foto unbewegt zurück. */
  function male(im, teile, t) {
    if (!im || !teile?.length || kaputt) return im;
    try {
      if (!g) { auf(); if (!g) return im }
      const w = im.width, h = im.height; if (c.width != w || c.height != h) { c.width = w; c.height = h } g.viewport(0, 0, w, h);
      const L = new Float32Array(MAX * 4), F = new Float32Array(MAX * 4), Q = new Float32Array(MAX * 4);
      teile.slice(0, MAX).forEach((z, i) => { const A = ART[z.art] || ART.arm, b = BREIT[z.breit] || 1; L.set([...z.a, ...z.b], i * 4); F.set([A.in * b, A.aus * Math.sqrt(b), A.lag, A.takt * (TEMPO[z.tempo] || 1)], i * 4); Q.set([A.s0, A.s1, A.g * Math.PI / 180 * (KRAFT[z.kraft] || 1), A.f || 0], i * 4) });
      bild(im); g.uniform2f(U.r, w / h, 1); g.uniform1f(U.t, t); g.uniform4fv(U.L, L); g.uniform4fv(U.F, F); g.uniform4fv(U.Q, Q);
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.drawElements(g.TRIANGLES, zahl, g.UNSIGNED_SHORT, 0); return c;
    } catch (e) { console.error(e); kaputt = true; return im }
  }
  return { ART, male, MAX, geht: () => { if (!g && !kaputt) try { auf() } catch (e) { console.error(e); kaputt = true } return !kaputt } };
})();
