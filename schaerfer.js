// Foto schärfer machen, für die Teas Video App
// Eigenes Verfahren ohne KI und ohne fremde Bausteine.
// 1. Vergrößern (Lanczos), 2. Kanten in der Helligkeit verstärken, 3. Rauschen schonen und helle Ränder vermeiden.
function gew(f){const g=[];let s=0;for(let k=-2;k<=3;k++){const x=Math.abs(k-f),p=Math.PI*x,w=x<1e-6?1:x<3?3*Math.sin(p)*Math.sin(p/3)/(p*p):0;g.push(w);s+=w}return g.map(v=>v/s)}
const G=[[-1,gew(.75)],[0,gew(.25)]];
function doppelt(src,w,h){const W=w*2,H=h*2,out=new Float32Array(W*H*3),t=new Float32Array(W*h);
 for(let c=0;c<3;c++){for(let y=0;y<h;y++)for(let x=0;x<W;x++){const [o,g]=G[x&1],b=(x>>1)+o;let s=0;for(let k=0;k<6;k++){const q=Math.min(w-1,Math.max(0,b+k-2));s+=g[k]*src[(y*w+q)*4+c]}t[y*W+x]=s}
  for(let y=0;y<H;y++){const [o,g]=G[y&1],b=(y>>1)+o;for(let x=0;x<W;x++){let s=0;for(let k=0;k<6;k++)s+=g[k]*t[Math.min(h-1,Math.max(0,b+k-2))*W+x];out[(y*W+x)*3+c]=s}}}return out}
function weich(a,w,h,sig){const r=Math.ceil(sig*2.5),g=[];let s=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*sig*sig));g.push(v);s+=v}
 const t=new Float32Array(a.length),o=new Float32Array(a.length);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=0;for(let i=-r;i<=r;i++)v+=g[i+r]*a[y*w+Math.min(w-1,Math.max(0,x+i))];t[y*w+x]=v/s}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=0;for(let i=-r;i<=r;i++)v+=g[i+r]*t[Math.min(h-1,Math.max(0,y+i))*w+x];o[y*w+x]=v/s}return o}
function streifen(src,w,h,zwei,st){const f=zwei?2:1,W=w*f,H=h*f;let rgb;
 if(zwei)rgb=doppelt(src,w,h);else{rgb=new Float32Array(W*H*3);for(let i=0,j=0;i<src.length;i+=4,j+=3){rgb[j]=src[i];rgb[j+1]=src[i+1];rgb[j+2]=src[i+2]}}
 const L=new Float32Array(W*H);for(let i=0;i<L.length;i++)L[i]=.299*rgb[i*3]+.587*rgb[i*3+1]+.114*rgb[i*3+2];
 const A=weich(L,W,H,zwei?1.3:.9),B=weich(L,W,H,zwei?2.6:2),out=new Uint8ClampedArray(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,d=L[i]-A[i],e=A[i]-B[i],k=d*d+e*e;let v=L[i]+st*(d*1.2+e*.35)*k/(k+3);
  let lo=255,hi=0;const R=f;for(let b=-R;b<=R;b+=R)for(let a=-R;a<=R;a+=R){const q=L[Math.min(H-1,Math.max(0,y+b))*W+Math.min(W-1,Math.max(0,x+a))];if(q<lo)lo=q;if(q>hi)hi=q}
  const sp=3+5*st;v=Math.min(hi+sp,Math.max(lo-sp,v));const z=v-L[i],j=i*4;out[j]=rgb[i*3]+z;out[j+1]=rgb[i*3+1]+z;out[j+2]=rgb[i*3+2]+z;out[j+3]=zwei?255:src[j+3]}
 return out}
function rechnen(px,w,h,zwei,st,melde){const f=zwei?2:1,out=new Uint8ClampedArray(w*f*h*f*4),N=256,M=12;
 for(let y=0;y<h;y+=N){const a=Math.max(0,y-M),b=Math.min(h,y+N+M),e=Math.min(h,y+N),s=streifen(px.subarray(a*w*4,b*w*4),w,b-a,zwei,st),z=w*f*4;
  out.set(s.subarray((y-a)*f*z,(e-a)*f*z),y*f*z);melde&&melde(e/h)}return out}
if(typeof self!=='undefined'&&self.postMessage)self.onmessage=e=>{const {id,px,w,h,zwei,st}=e.data,o=rechnen(px,w,h,zwei,st,p=>self.postMessage({id,p}));self.postMessage({id,o,W:w*(zwei?2:1),H:h*(zwei?2:1)},[o.buffer])};
