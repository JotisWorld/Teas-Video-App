// Erkennt Gesprochenes direkt auf dem Gerät (Whisper base, Apache-2.0, über transformers.js, Apache-2.0).
// In Claude liegen die Sprachdateien neben der App, im Internet kommen sie von jsDelivr.
let pipe;
const CDN='https://cdn.jsdelivr.net/npm/',WB=CDN+'tempest-whisper-base@1.0.0/model/',TJ=CDN+'@huggingface/transformers@3.8.1/dist/';
const FE={feature_extractor_type:'WhisperFeatureExtractor',processor_class:'WhisperProcessor',chunk_length:30,feature_size:80,hop_length:160,n_fft:400,n_samples:480000,nb_max_frames:3000,padding_side:'right',padding_value:0,return_attention_mask:false,sampling_rate:16000};
// Der Browser kennt die zwei Faltungen nur mit vorzeichenlosen Gewichten, deshalb hier umrechnen.
function fix(b){for(const [w,n,z,t] of [[3367474,122880,3367403,3367445],[3490519,786432,3490447,3490490]]){if(b[t]!=3||b[z+1]!=3)continue;for(let i=w;i<w+n;i++)b[i]=b[i]+127&255;b[t]=2;b[z+1]=2;b[z+4]=127}}
async function start(own,say){
  const at=n=>new URL('sprache/'+n,import.meta.url).href;
  const F=own?{'encoder_model_int8.onnx':[at('encoder.wasm')],'decoder_model_merged_int8.onnx':[at('decoder0.wasm'),at('decoder1.wasm')],'tokenizer.json':[at('tokenizer.json')],'config.json':[at('config.json')],'generation_config.json':[at('generation_config.json')]}
    :{'encoder_model_int8.onnx':[WB+'onnx/encoder_model_int8.onnx'],'decoder_model_merged_int8.onnx':[WB+'onnx/decoder_model_merged_int8.onnx'],'tokenizer.json':[WB+'tokenizer.json'],'config.json':[WB+'config.json'],'generation_config.json':[WB+'generation_config.json']};
  let got=0;const all=79e6;
  const get=async u=>{let store;try{store=await caches.open('sprache-1');const h=await store.match(u);if(h){const b=await h.arrayBuffer();got+=b.byteLength;say({p:got/all});return new Uint8Array(b)}}catch{store=null}
    const r=await fetch(u);if(!r.ok)throw Error('Laden '+r.status);const rd=r.body.getReader(),L=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;L.push(value);n+=value.length;got+=value.length;say({p:Math.min(1,got/all)})}
    const o=new Uint8Array(n);let i=0;for(const x of L){o.set(x,i);i+=x.length}try{await store?.put(u,new Response(o))}catch{}return o};
  const m=await import(own?at('transformers.js'):TJ+'transformers.min.js');
  m.env.allowLocalModels=false;m.env.useBrowserCache=false;m.env.useCustomCache=true;
  m.env.customCache={async match(k){const n=String(k).split('/').pop();if(n=='preprocessor_config.json')return new Response(JSON.stringify(FE));if(n=='tokenizer_config.json')return new Response('{"tokenizer_class":"WhisperTokenizer","processor_class":"WhisperProcessor"}');if(!F[n])return;const p=[];for(const u of F[n])p.push(await get(u));if(n[0]=='e')fix(p[0]);return new Response(new Blob(p))},async put(){}};
  const w=m.env.backends.onnx.wasm;w.numThreads=1;w.proxy=false;w.wasmPaths=own?{mjs:at('ort.js'),wasm:at('ort.wasm')}:TJ;
  return m.pipeline('automatic-speech-recognition','whisper-base',{device:'wasm',dtype:'int8'});
}
export async function hoeren(audio,lang,own,say){
  pipe??=start(own,say).catch(e=>{pipe=null;throw e});const p=await pipe;say({p:1,denkt:true});
  const r=await p(audio,{language:lang,task:'transcribe',return_timestamps:true,chunk_length_s:audio.length>464000?30:0,stride_length_s:audio.length>464000?5:0});
  const end=audio.length/16000,out=[];
  for(const c of r.chunks||[]){const t=c.text.trim();if(!t)continue;let a=c.timestamp[0]??0,b=c.timestamp[1]??end;b=Math.min(end,Math.max(b,a+.4));
    const W=t.split(/\s+/),L=[];let s='';for(const w of W){if(s&&(s+' '+w).length>64){L.push(s);s=w}else s=s?s+' '+w:w}L.push(s);
    const n=L.reduce((x,l)=>x+l.length,0);for(const l of L){const d=(b-a)*l.length/n;out.push({a,b:a+d,t:l});a+=d;}}
  return out;
}
if(typeof document=='undefined')onmessage=async e=>{const d=e.data;if(d=='hallo')return postMessage({da:1});try{postMessage({ok:await hoeren(d.audio,d.lang,d.own,m=>postMessage(m))})}catch(x){postMessage({fehler:String(x&&x.message||x)})}};
