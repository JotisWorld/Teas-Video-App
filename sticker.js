// Formen und Sticker für Teas Video App. Alles hier ist selbst gezeichnet, ohne fremde Bilder.
// Jede Form liegt in einem Feld von -50 bis 50.
{
const P=s=>new Path2D(s),circ=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const ell=(x,y,a,b,w=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,w,0,7);return p},join=(...q)=>{const p=new Path2D();q.forEach(x=>p.addPath(x));return p};
const HZ='M0 46C-64 6-54-42-25-42C-10-42-2-32 0-24C2-32 10-42 25-42C54-42 64 6 0 46Z';
const star=(n,R,r)=>{const p=new Path2D(),q=[];for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,s=i%2?r:R;q.push([Math.cos(a)*s,Math.sin(a)*s])}
  q.forEach((v,i)=>{const w=q[(i+1)%q.length],u=q[(i+q.length-1)%q.length],k=i%2?.12:.2;const a=[v[0]+(u[0]-v[0])*k,v[1]+(u[1]-v[1])*k],b=[v[0]+(w[0]-v[0])*k,v[1]+(w[1]-v[1])*k];i?p.lineTo(...a):p.moveTo(...a);p.quadraticCurveTo(...v,...b)});p.closePath();return p};
const wave=(n,R,d)=>{const p=new Path2D();for(let i=0;i<=n*12;i++){const a=i/(n*12)*Math.PI*2,s=R+Math.cos(a*n)*d;p[i?'lineTo':'moveTo'](Math.sin(a)*s,-Math.cos(a)*s)}p.closePath();return p};
const petals=(n,o,a,b)=>{const p=[];for(let i=0;i<n;i++){const w=i*2*Math.PI/n;p.push(ell(Math.sin(w)*o,-Math.cos(w)*o,a,b,w))}return join(...p,ell(0,0,o*.8,o*.8))};
const rr=(x,y,w,h,r)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p};
const cloud=()=>join(ell(-26,8,22,20),ell(-4,-10,25,25),ell(23,4,24,22),rr(-40,2,82,27,13));
const cat=()=>P('M-42-8C-46-28-44-44-38-46C-32-47-24-38-18-33C-7-37 7-37 18-33C24-38 32-47 38-46C44-44 46-28 42-8C50 26 26 44 0 44C-26 44-50 26-42-8Z');
const bfly=()=>join(P('M0-6C-10-46-50-48-48-20C-47-4-24 4 0 4Z'),P('M0-6C10-46 50-48 48-20C47-4 24 4 0 4Z'),P('M0 0C-34 0-44 18-34 34C-24 48-4 34 0 12Z'),P('M0 0C34 0 44 18 34 34C24 48 4 34 0 12Z'));
const paw=()=>join(P('M0-4C16-4 32 14 32 28C32 42 18 44 0 38C-18 44-32 42-32 28C-32 14-16-4 0-4Z'),ell(-36,-4,10,14,-.35),ell(-14,-28,11,16,-.1),ell(14,-28,11,16,.1),ell(36,-4,10,14,.35));
window.FORM={herz:['Herz',P(HZ)],stern:['Stern',star(5,52,27)],kreis:['Kreis',ell(0,0,48,48)],blume:['Blume',petals(6,27,17,21)],wolke:['Wolke',cloud()],pfote:['Pfote',paw()],katze:['Kätzchen',cat()],schmetter:['Schmetterling',bfly()],keks:['Keks',wave(12,45,3)],oval:['Oval',ell(0,0,38,49)],ecken:['Runde Ecken',rr(-46,-46,92,92,20)]};

/* Zeichenhilfen */
const fill=(c,p,f)=>{c.fillStyle=f;c.fill(p)},line=(c,p,f,w)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(p)};
const rim=(c,p,w=9)=>line(c,p,'#fff',w);
const face=(c,x,y,s=1,mood)=>{c.save();c.translate(x,y);c.scale(s,s);for(const q of [-1,1]){if(mood=='zu')line(c,P(`M${q*13-5} 0q5-6 10 0`),'#4a1626',2.6);else{fill(c,ell(q*13,0,4.2,5.2),'#4a1626');fill(c,ell(q*13-1.4,-2,1.5,1.7),'#fff')}fill(c,ell(q*22,8,5,3.2),'#ff5f8a88')}line(c,P('M-5 5q5 6 10 0'),'#4a1626',2.4);c.restore()};
const grad=(c,a,b,y0=-45,y1=45)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const heart=(c,x,y,s,a,b,w=0,edge=true)=>{c.save();c.translate(x,y);c.rotate(w);c.scale(s,s);const h=P(HZ);if(edge)rim(c,h,10/s);fill(c,h,grad(c,a,b));c.save();c.clip(h);fill(c,ell(-24,-24,11,7,-.6),'#ffffffb0');fill(c,ell(-36,-10,3.5,5,.2),'#ffffff90');c.restore();c.restore()};
const spark=(c,x,y,s,f='#ffd84d')=>{c.save();c.translate(x,y);c.scale(s,s);const p=P('M0-10Q1.5-1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5-10 0Q-1.5-1.5 0-10Z');rim(c,p,5);fill(c,p,f);c.restore()};
const D={
herz1:['Rosa Herzchen',c=>heart(c,0,0,.92,'#ff9fc4','#ff5c93')],
herz2:['Rotes Herz',c=>heart(c,0,0,.92,'#ff5a6e','#c9123a')],
herz3:['Lachendes Herz',c=>{heart(c,0,0,.92,'#ffb1cf','#ff74a4');face(c,0,-4,1)}],
herz4:['Schlafendes Herz',c=>{heart(c,0,4,.84,'#d9c2ff','#a884f0');face(c,0,1,.95,'zu');spark(c,36,-36,.9)}],
herz5:['Drei Herzchen',c=>{heart(c,-18,12,.58,'#ff8fb8','#f2447c',-.2);heart(c,22,4,.48,'#ffc0d8','#ff86b0',.22);heart(c,4,-28,.34,'#ff6a7f','#d31e45')}],
herz6:['Herz mit Schleife',c=>{heart(c,0,6,.84,'#ff8fae','#ee3f6f');for(const q of [-1,1]){const p=P(`M0-26C${q*10}-44 ${q*28}-46 ${q*29}-32C${q*30}-16 ${q*12}-16 0-24Z`);rim(c,p,6);fill(c,p,'#fff1a8');line(c,P(`M${q*4}-26Q${q*14}-32 ${q*20}-31`),'#e0b93a',2)}fill(c,ell(0,-25,6,6),'#ffd84d')}],
herz7:['Regenbogenherz',c=>{const h=P(HZ);c.scale(.92,.92);rim(c,h,10);c.save();c.clip(h);['#ff6b7d','#ffab5c','#ffe169','#7ed98a','#6cc3ff','#b593f5'].forEach((f,i)=>{c.fillStyle=f;c.fillRect(-60,-46+i*15.4,120,16)});fill(c,ell(-24,-24,11,7,-.6),'#ffffffa0');c.restore()}],
herz8:['Pfeilherz',c=>{line(c,P('M-46 30L44-28'),'#fff',9);line(c,P('M-46 30L44-28'),'#c98a4b',4);heart(c,0,2,.74,'#ff8fb8','#ef3e74');line(c,P('M24-15L44-28M34-32L45-29L41-18'),'#c98a4b',4);for(const k of [0,7])line(c,P(`M${-38+k} ${25-k*.65}l-11-1M${-38+k} ${25-k*.65}l-3 11`),'#ff86b0',3.4)}],
stern:['Lachender Stern',c=>{const p=star(5,48,26);rim(c,p);fill(c,p,grad(c,'#ffe88a','#ffc21f'));face(c,0,3,.8)}],
blume:['Blümchen',c=>{const p=petals(6,25,15,20);rim(c,p);fill(c,p,grad(c,'#ffd1e6','#ff9cc7'));fill(c,ell(0,0,17,17),'#ffd84d');face(c,0,-1,.55)}],
sonne:['Sonne',c=>{const p=star(12,49,35);rim(c,p,7);fill(c,p,'#ffb02e');fill(c,ell(0,0,31,31),grad(c,'#ffe786','#ffcb3d',-30,30));face(c,0,-1,.9)}],
mond:['Mond',c=>{const p=P('M12-45C-30-44-50-8-38 18C-26 45 14 52 36 26C8 32-10 14-9-10C-8-26 0-38 12-45Z');rim(c,p);fill(c,p,grad(c,'#fff2b0','#ffd257'));line(c,P('M-27 4q4-5 8 0'),'#4a1626',2.4);fill(c,ell(-25,12,4,2.6),'#ff5f8a88');spark(c,26,-20,1);spark(c,40,4,.6)}],
wolke:['Wölkchen',c=>{const p=cloud();rim(c,p);fill(c,p,grad(c,'#ffffff','#cfe9fb',-35,30));face(c,0,6,.85)}],
regen:['Regenbogen',c=>{['#ff6b7d','#ffab5c','#ffe169','#7ed98a','#6cc3ff','#b593f5'].forEach((f,i)=>{if(!i)line(c,P('M-36 24A36 36 0 0 1 36 24'),'#fff',18);});['#ff6b7d','#ffab5c','#ffe169','#7ed98a','#6cc3ff','#b593f5'].forEach((f,i)=>{const r=41-i*4.4;c.lineCap='butt';c.strokeStyle=f;c.lineWidth=4.9;c.beginPath();c.arc(0,24,r,Math.PI,0);c.stroke()});for(const q of [-1,1]){c.save();c.translate(q*30,27);c.scale(.42,.42);const p=cloud();rim(c,p,12);fill(c,p,'#fff');fill(c,ell(0,16,30,9),'#dcefff');c.restore()}}],
schmetter:['Schmetterling',c=>{const p=bfly();rim(c,p);fill(c,p,grad(c,'#c6a6ff','#ff9ed0'));for(const q of [-1,1]){fill(c,ell(q*29,-22,9,8),'#ffffffa0');fill(c,ell(q*22,22,6,6),'#ffffffa0');line(c,P(`M0-14Q${q*4}-32 ${q*13}-36`),'#5a2a55',2.4)}fill(c,ell(0,4,4.5,20),'#5a2a55')}],
pfote:['Pfötchen',c=>{const p=paw();rim(c,p);fill(c,p,grad(c,'#ffc0a3','#f28b6c'))}],
katze:['Kätzchen',c=>{const p=cat();rim(c,p);fill(c,p,grad(c,'#ffd9a6','#f7ae62'));for(const q of [-1,1]){fill(c,P(`M${q*36}-38Q${q*39}-28 ${q*37}-18L${q*25}-28Z`),'#ff9cae');line(c,P(`M${q*28} 14l${q*15}-3M${q*28} 19l${q*15} 3`),'#8a5527',1.8)}line(c,P('M0-33v11M-9-31l2 8M9-31l-2 8'),'#d98838',3.4);face(c,0,6,1.05);fill(c,P('M-3 9h6l-3 4Z'),'#e2607a')}],
keks:['Keks',c=>{const p=wave(12,42,2.6);rim(c,p);fill(c,p,grad(c,'#efbd7d','#d18b45'));for(const [x,y,r] of [[-24,-22,5],[2,-31,4],[25,-20,5.5],[-32,6,4],[33,8,4.4],[-16,29,5],[13,31,4.6]])fill(c,ell(x,y,r,r*.85),'#6b3a1e');face(c,0,2,.9)}],
ballon:['Luftballon',c=>{line(c,P('M0 26C8 34-8 40 1 49'),'#a86a7c',2.4);const p=P('M0-48C24-48 34-30 33-14C32 6 14 22 0 24C-14 22-32 6-33-14C-34-30-24-48 0-48Z');rim(c,p);fill(c,p,grad(c,'#8fd0ff','#3f9df0'));fill(c,P('M-5 28L0 22L5 28Z'),'#2f83d1');fill(c,ell(-15,-29,6,10,.5),'#ffffffa8');face(c,0,-12,.8)}],
krone:['Krone',c=>{const p=P('M-42-20Q-40-25-36-21L-20-6L-4-33Q0-38 4-33L20-6L36-21Q40-25 42-20L35 25Q34 31 28 31H-28Q-34 31-35 25Z');rim(c,p);fill(c,p,grad(c,'#ffe786','#f5b324'));fill(c,rr(-33,15,66,9,4),'#e2982a');for(const [x,y,f] of [[0,4,'#ff5c93'],[-22,8,'#6cc3ff'],[22,8,'#7ed98a']])fill(c,ell(x,y,5,5),f)}],
klee:['Glücksklee',c=>{line(c,P('M2 8Q6 30 18 44'),'#fff',12);line(c,P('M2 8Q6 30 18 44'),'#3b9150',5);for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2+Math.PI/4);heart(c,0,-23,.47,'#8fdf8f','#46b060',0);c.restore()}}],
kracher:['Feuerwerk',c=>{const F=['#ff5c93','#ffd84d','#6cc3ff','#7ed98a','#b593f5','#ff9b52'];for(const pass of [0,1])for(let i=0;i<12;i++){const a=i*Math.PI/6,C=Math.cos(a),Z=Math.sin(a),l=P(`M${C*13} ${Z*13}L${C*32} ${Z*32}`);if(!pass)line(c,l,'#fff',11);else line(c,l,F[i%6],5);const d=ell(C*43,Z*43,3.6,3.6);if(!pass)line(c,d,'#fff',6);else fill(c,d,F[(i+2)%6])}}],
funkel:['Glitzer',c=>{spark(c,-6,4,3.6);spark(c,30,-28,1.7,'#ff9cc7');spark(c,28,30,1.3,'#8fd0ff')}],
blase:['Sprechblase',c=>{const p=P('M-28-36H28Q46-36 46-18V6Q46 24 28 24H-6L-26 44L-22 24H-28Q-46 24-46 6V-18Q-46-36-28-36Z');line(c,p,'#7d1128',9);fill(c,p,'#fff')}],
rund:['Runde Sprechblase',c=>{const p=P('M4-42C30-42 47-27 47-5C47 17 30 31 4 31C-1 31-6 30-10 29Q-20 41-36 43Q-27 34-28 23C-37 16-41 6-41-5C-41-27-22-42 4-42Z');line(c,p,'#7d1128',9);fill(c,p,'#fff')}],
pfeil:['Pfeil',c=>{const p=P('M-42 6C-26-22 0-24 16-14L10-30Q9-36 15-34L43-12Q46-9 43-6L22 20Q17 24 17 17L19 4C2-6-18 0-32 18Q-40 24-43 15Z');rim(c,p);fill(c,p,grad(c,'#ff9b7a','#ff5c6e'))}]
};
/* Flaggen, 90 x 60 */
const h=(...f)=>c=>f.forEach((x,i)=>{c.fillStyle=x;c.fillRect(-45,-30+i*60/f.length,90,60/f.length+.4)}),v=(...f)=>c=>f.forEach((x,i)=>{c.fillStyle=x;c.fillRect(-45+i*90/f.length,-30,90/f.length+.4,60)});
const nord=(bg,a,b)=>c=>{const R=(x,y,w,q,f)=>{c.fillStyle=f;c.fillRect(x,y,w,q)};R(-45,-30,90,60,bg);if(b){R(-22,-30,16,60,a);R(-45,-8,90,16,a);R(-18,-30,8,60,b);R(-45,-4,90,8,b)}else{R(-20,-30,11,60,a);R(-45,-5.5,90,11,a)}};
const st=(c,x,y,r,f,w=0)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2+w,s=i%2?r*.382:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*s,y+Math.sin(a)*s)}c.fill()};
const FL={
gr:['Griechenland',c=>{for(let i=0;i<9;i++){c.fillStyle=i%2?'#fff':'#0d5eaf';c.fillRect(-45,-30+i*60/9,90,60/9+.4)}const u=60/9;c.fillStyle='#0d5eaf';c.fillRect(-45,-30,5*u,5*u);c.fillStyle='#fff';c.fillRect(-45+2*u,-30,u,5*u);c.fillRect(-45,-30+2*u,5*u,u)}],
de:['Deutschland',h('#111','#dd0000','#ffce00')],
gb:['Großbritannien',c=>{c.fillStyle='#012169';c.fillRect(-45,-30,90,60);c.lineCap='butt';const L=(w,f,q)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();q.forEach(([a,b,d,e])=>{c.moveTo(a,b);c.lineTo(d,e)});c.stroke()};L(12,'#fff',[[-45,-30,45,30],[45,-30,-45,30]]);c.save();c.beginPath();for(const t of [[45,0,45,30],[0,30,-45,30],[-45,0,-45,-30],[0,-30,45,-30]]){c.moveTo(0,0);c.lineTo(t[0],t[1]);c.lineTo(t[2],t[3]);c.closePath()}c.clip();L(8,'#c8102e',[[-45,-30,45,30],[45,-30,-45,30]]);c.restore();L(20,'#fff',[[0,-30,0,30],[-45,0,45,0]]);L(12,'#c8102e',[[0,-30,0,30],[-45,0,45,0]])}],
at:['Österreich',h('#c8102e','#fff','#c8102e')],
ch:['Schweiz',c=>{c.fillStyle='#d52b1e';c.fillRect(-45,-30,90,60);c.fillStyle='#fff';c.fillRect(-5.5,-18,11,36);c.fillRect(-18,-5.5,36,11)}],
fr:['Frankreich',v('#002654','#fff','#ce1126')],it:['Italien',v('#009246','#fff','#ce2b37')],
es:['Spanien',c=>{c.fillStyle='#aa151b';c.fillRect(-45,-30,90,60);c.fillStyle='#f1bf00';c.fillRect(-45,-15,90,30)}],
nl:['Niederlande',h('#ae1c28','#fff','#21468b')],be:['Belgien',v('#111','#fae042','#ed2939')],
tr:['Türkei',c=>{c.fillStyle='#e30a17';c.fillRect(-45,-30,90,60);c.fillStyle='#fff';c.beginPath();c.arc(-15,0,15,0,7);c.fill();c.fillStyle='#e30a17';c.beginPath();c.arc(-11.2,0,12,0,7);c.fill();st(c,5,0,7.5,'#fff',-Math.PI/2)}],
pl:['Polen',h('#fff','#dc143c')],cz:['Tschechien',c=>{h('#fff','#d7141a')(c);c.fillStyle='#11457e';c.beginPath();c.moveTo(-45,-30);c.lineTo(0,0);c.lineTo(-45,30);c.fill()}],
ua:['Ukraine',h('#0057b7','#ffd700')],ro:['Rumänien',v('#002b7f','#fcd116','#ce1126')],bg:['Bulgarien',h('#fff','#00966e','#d62612')],hu:['Ungarn',h('#ce2939','#fff','#477050')],
se:['Schweden',nord('#006aa7','#fecc02')],dk:['Dänemark',nord('#c8102e','#fff')],no:['Norwegen',nord('#ba0c2f','#fff','#00205b')],fi:['Finnland',nord('#fff','#002f6c')],
ie:['Irland',v('#169b62','#fff','#ff883e')],
us:['USA',c=>{for(let i=0;i<13;i++){c.fillStyle=i%2?'#fff':'#b22234';c.fillRect(-45,-30+i*60/13,90,60/13+.3)}c.fillStyle='#3c3b6e';c.fillRect(-45,-30,38,60*7/13);for(let y=0;y<9;y++)for(let x=0;x<(y%2?5:6);x++)st(c,-45+3.2+x*6.3+(y%2?3.15:0),-30+3.2+y*3.22,1.7,'#fff')}],
jp:['Japan',c=>{c.fillStyle='#fff';c.fillRect(-45,-30,90,60);fill(c,ell(0,0,18,18),'#bc002d')}],
eu:['Europa',c=>{c.fillStyle='#003399';c.fillRect(-45,-30,90,60);for(let i=0;i<12;i++)st(c,Math.sin(i*Math.PI/6)*20,-Math.cos(i*Math.PI/6)*20,4,'#ffcc00')}]};
const cache={};
const E=window.EIGENE||{},mein=n=>Object.keys(E).filter(k=>k.startsWith('b_'+n));
window.STICKER={flherz:['Flaggen-Herzen',Object.keys(FL).map(k=>'h_'+k)],rot:['Rote Herzen',mein('rot')],wasser:['Wasserherzen',mein('wasser')],himmel:['Himmel und Blumen',mein('himmel')],gothic:['Gothic und Schmuck',mein('gothic')],lippe:['Lippen',mein('lippe')],suess:['Süße Sticker',['herz7','pfote','regen','wolke','krone','keks','blase','rund']],flaggen:['Länderflaggen',Object.keys(FL).map(k=>'f_'+k)]};
window.stickerName=k=>k.startsWith('h_')?FL[k.slice(2)][0]+'-Herz':E[k]?E[k][0]:k.startsWith('f_')?FL[k.slice(2)][0]:D[k]?.[0]||'Sticker';
window.stickerBild=k=>{if(cache[k])return cache[k];if(E[k]){const [,w,h,u]=E[k],c=document.createElement('canvas'),i=new Image;c.width=w;c.height=h;i.onload=()=>{c.getContext('2d').drawImage(i,0,0,w,h);window.stickerDa?.()};i.src=u;return cache[k]=c}if(k.startsWith('h_')){const c=document.createElement('canvas'),n=k.slice(2),x=c.getContext('2d'),p=P(HZ);c.width=c.height=600;x.translate(300,300);x.scale(5.5,5.5);rim(x,p,10);x.save();x.clip(p);x.save();x.translate(0,1);if(n=='tr'){x.fillStyle='#e30a17';x.fillRect(-60,-60,120,120);x.translate(5,-5)}n=='tr'?x.scale(1.3,1.3):/^(jp|eu|ch)$/.test(n)?x.scale(1.7,1.7):x.scale(1.12,1.62);FL[n][1](x);x.restore();fill(x,ell(-25,-29,10,5,-.6),'#ffffff70');x.restore();line(x,p,'#00000022',.8);return cache[k]=c}
const c=document.createElement('canvas'),f=k.startsWith('f_');c.width=600;c.height=f?420:600;const x=c.getContext('2d');x.translate(300,f?210:300);x.scale(5.6,5.6);
  if(f){const p=rr(-45,-30,90,60,5);line(x,p,'#fff',7);x.save();x.clip(p);FL[k.slice(2)][1](x);x.restore();line(x,p,'#00000022',.8)}else D[k]?.[1](x);return cache[k]=c};
window.stickerKlein=k=>{if(E[k])return E[k][3];const b=stickerBild(k),c=document.createElement('canvas');c.width=120;c.height=120*b.height/b.width;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL()};
}
