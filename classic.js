
const $=id=>document.getElementById(id),L='ABCDE';
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const newTest=n=>({id:uid(),n,key:[],res:[],opts:5,ro:[]});
let ALL={tests:[],cur:0},S,pend=null,armed=false;
try{const d=JSON.parse(localStorage.getItem('bsg1')||'{}');
 if(d.tests&&d.tests.length)ALL=d;else if(d.key!==undefined||d.res)ALL.tests=[Object.assign(newTest('Test 1'),d)]}catch(e){}
if(!ALL.tests.length)ALL.tests.push(newTest('Test 1'));
ALL.tests.forEach(t=>{if(!t.id)t.id=uid();t.key=typeof t.key==='string'?[...t.key]:(t.key||[]);t.res=t.res||[];t.res.forEach(r=>{if(typeof r.a==='string')r.a=[...r.a]})});
ALL.cur=Math.min(+ALL.cur||0,ALL.tests.length-1);S=ALL.tests[ALL.cur];
const persist=()=>{try{localStorage.setItem('bsg1',JSON.stringify(ALL));$('warn').textContent=''}catch(e){$('warn').textContent='Storage is full, so your latest changes were not saved. Delete old results or tests.'}};
const tabs=['setup','sheet','scan','results'],tn=['Setup','Sheet','Scan','Results'];
$('nav').innerHTML=tabs.map((t,i)=>`<button data-t="${t}">${tn[i]}</button>`).join('');
function show(t){if(t!=='scan'&&camStream)camStop();tabs.forEach(x=>$(x).hidden=x!==t);[...$('nav').children].forEach(b=>b.classList.toggle('on',b.dataset.t===t));if(t==='results')renderRes();if(t==='sheet')renderSheet()}
$('nav').onclick=e=>{if(e.target.dataset.t)show(e.target.dataset.t)};
$('key').value=keyStr();$('opts').value=S.opts;
const okL=()=>[...L].slice(0,S.opts);
const fmt=k=>k==null||k===''||k==='-'?'blank':k==='*'?'multiple':k.split('').join('+');
function keyStr(){return S.key.map(k=>k.length>1?'('+k+')':k).join('')}
function parseKey(t){const out=[],re=/[(\[]([A-Ea-e ,]+)[)\]]|([A-Ea-e])/g;let m;while(m=re.exec(t)){const g=[...new Set((m[1]||m[2]).toUpperCase().replace(/[^A-E]/g,'').split(''))].filter(c=>okL().includes(c)).sort().join('');if(g)out.push(g)}return out.slice(0,50)}
function kgrid(){$('kgrid').innerHTML=S.key.map((k,q)=>`<div class="kq"><b>${q+1}</b>`+okL().map(c=>`<button data-q="${q}" data-l="${c}" class="${k.includes(c)?'pri':''}">${c}</button>`).join('')+'</div>').join('')}
const keyEdited=()=>{$('key').value=keyStr();persist();keyInfo();kgrid()};
$('kgrid').onclick=e=>{const b=e.target;if(b.dataset.q===undefined)return;const q=+b.dataset.q,cur=new Set(S.key[q]);if(cur.has(b.dataset.l)){if(cur.size>1)cur.delete(b.dataset.l)}else cur.add(b.dataset.l);S.key[q]=[...cur].sort().join('');keyEdited()};
$('kadd').onclick=()=>{if(S.key.length<50){S.key.push('A');keyEdited()}};
$('kdel').onclick=()=>{S.key.pop();keyEdited()};
function nextAns(cur,l,k){if(l==='-')return'-';let st;if(k&&k.length>1){st=new Set(cur==='-'||cur==='*'?[]:cur.split(''));st.has(l)?st.delete(l):st.add(l)}else st=new Set([l]);return st.size?[...st].sort().join(''):'-'}
function keyInfo(){$('keyinfo').textContent=S.key.length?`${S.key.length} questions, choices ${okL().join(', ')}.${S.key.some(k=>k.length>1)?' A question with several correct letters needs exactly those marked.':''} Saved students are re-graded if you change the key.`:'No key yet.'}
$('key').oninput=e=>{S.key=parseKey(e.target.value);persist();keyInfo();kgrid()};
$('opts').onchange=e=>{S.opts=+e.target.value;S.key=S.key.map(k=>[...k].filter(c=>okL().includes(c)).join('')).filter(Boolean);$('key').value=keyStr();persist();keyInfo();kgrid()};
keyInfo();
function rosterSet(){$('rost').innerHTML=S.ro.map(n=>`<option value="${esc(n)}">`).join('')}
$('roster').value=S.ro.join('\n');rosterSet();
$('roster').oninput=e=>{S.ro=e.target.value.split('\n').map(x=>x.trim()).filter(Boolean);persist();rosterSet()};
const nextName=()=>S.ro.find(n=>!S.res.some(r=>r.n===n))||'';
// sheet geometry (600x800 units); corner square centers are the anchors
const pos=q=>[q<25?80:330,130+(q%25)*24],bc=(q,c)=>{const[x,y]=pos(q);return[x+30+c*32,y]};
function renderSheet(){
 const N=S.key.length||50;
 let s='';
 [[30,30],[540,30],[30,740],[540,740]].forEach(([x,y])=>s+=`<rect x="${x}" y="${y}" width="30" height="30" fill="#000"/>`);
 s+=`<text x="300" y="50" font-size="15" font-weight="bold" text-anchor="middle" fill="#000">${esc(S.n)}</text>`;s+='<rect x="80" y="60" width="310" height="40" fill="none" stroke="#000" stroke-width="2"/><text x="80" y="108" font-size="8" fill="#000">PRINT YOUR NAME INSIDE THE BOX</text><text x="405" y="92" font-size="14" fill="#000">Date: ________</text>';
 for(let col=0;col<(N>25?2:1);col++)for(let c=0;c<S.opts;c++){const[x]=pos(col*25);s+=`<text x="${x+30+c*32}" y="118" font-size="11" text-anchor="middle" fill="#000">${L[c]}</text>`}
 for(let q=0;q<N;q++){const[x,y]=pos(q);s+=`<text x="${x+14}" y="${y+4}" font-size="11" text-anchor="end" fill="#000">${q+1}</text>`;
  for(let c=0;c<S.opts;c++){const[cx,cy]=bc(q,c);s+=`<circle cx="${cx}" cy="${cy}" r="8" fill="none" stroke="#000" stroke-width="1"/>`}}
 const two=ALL.perPage===2,sty='background:#fff;width:100%;display:block;margin:auto;font-family:Arial,sans-serif;border:1px solid #ccc',g=x=>`<g transform="translate(${x},58.3) scale(.91667)">${s}</g>`;
  $('sheetWrap').innerHTML=two?`<svg class="two" viewBox="0 0 1100 850" xmlns="http://www.w3.org/2000/svg" style="${sty};max-width:1000px">${g(0)}${g(550)}<line x1="550" y1="0" x2="550" y2="850" stroke="#999" stroke-width="1" stroke-dasharray="6 6"/></svg>`:`<svg viewBox="0 0 600 800" xmlns="http://www.w3.org/2000/svg" style="${sty};max-width:560px">${s}</svg>`;
  $('pgs').textContent=two?'@page{size:landscape;margin:.3in}':'@page{size:portrait}';
  $('ppnote').textContent=two?'Print on landscape paper at 100% scale (no \u201cfit to page\u201d). Then cut along the dashed line, or leave each page whole and tick \u201ctwo sheets\u201d in the Scan tab.':''
}
// image helpers
function homog(s,d){const A=[];for(let i=0;i<4;i++){const[x,y]=s[i],[u,v]=d[i];A.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v])}
 for(let i=0;i<8;i++){let m=i;for(let r=i+1;r<8;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];
  for(let r=0;r<8;r++){if(r===i)continue;const f=A[r][i]/A[i][i];for(let c=i;c<9;c++)A[r][c]-=f*A[i][c]}}
 return A.map((r,i)=>r[8]/r[i])}
const mp=(h,x,y)=>{const w=h[6]*x+h[7]*y+1;return[(h[0]*x+h[1]*y+h[2])/w,(h[3]*x+h[4]*y+h[5])/w]};
function blobs(dark,w,h){const lab=new Uint8Array(w*h),out=[],st=[],M=Math.max(w,h);
 for(let s0=0;s0<dark.length;s0++){if(lab[s0]||!dark[s0])continue;
  let a=0,x0=w,x1=0,y0=h,y1=0,sx=0,sy=0;st.length=0;st.push(s0);lab[s0]=1;
  while(st.length){const p=st.pop(),x=p%w,y=(p/w)|0;a++;sx+=x;sy+=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
   if(x>0&&dark[p-1]&&!lab[p-1]){lab[p-1]=1;st.push(p-1)}
   if(x<w-1&&dark[p+1]&&!lab[p+1]){lab[p+1]=1;st.push(p+1)}
   if(y>0&&dark[p-w]&&!lab[p-w]){lab[p-w]=1;st.push(p-w)}
   if(y<h-1&&dark[p+w]&&!lab[p+w]){lab[p+w]=1;st.push(p+w)}}
  const bw=x1-x0+1,bh=y1-y0+1;
  if(bw>.008*M&&bw<.15*M&&bh>.008*M&&bh<.15*M&&bw/bh>.55&&bw/bh<1.8&&a/(bw*bh)>.7)out.push({x:sx/a,y:sy/a,a,f:a/(bw*bh)})}
 return out}
function masks(g,w,h){const M=Math.max(w,h),W=w+1,I=new Float64Array(W*(h+1)),R=Math.round(M/12);
 for(let y=0;y<h;y++){let r=0;for(let x=0;x<w;x++){r+=g[y*w+x];I[(y+1)*W+x+1]=I[y*W+x+1]+r}}
 const ad=(C,F)=>{const d=new Uint8Array(w*h);for(let y=0;y<h;y++){const y0=Math.max(0,y-R),y1=Math.min(h,y+R+1);for(let x=0;x<w;x++){const x0=Math.max(0,x-R),x1=Math.min(w,x+R+1),mean=(I[y1*W+x1]-I[y0*W+x1]-I[y1*W+x0]+I[y0*W+x0])/((y1-y0)*(x1-x0));if(g[y*w+x]<mean-C&&g[y*w+x]<mean*F)d[y*w+x]=1}}return d};
 const hist=new Array(256).fill(0);g.forEach(v=>hist[v]++);let sum=0;for(let i=0;i<256;i++)sum+=i*hist[i];
 let wB=0,sB=0,best=0,th=128;for(let i=0;i<256;i++){wB+=hist[i];const wF=g.length-wB;if(!wB)continue;if(!wF)break;sB+=i*hist[i];const mB=sB/wB,mF=(sum-sB)/wF,v=wB*wF*(mB-mF)**2;if(v>best){best=v;th=i}}
 const ot=()=>{const d=new Uint8Array(w*h);for(let i=0;i<d.length;i++)d[i]=g[i]<th?1:0;return d};
 return[()=>ad(0,.5),()=>ad(25,2),()=>ad(14,2),ot]}
function pickCorners(c){
 const as=c.map(b=>b.a).sort((p,q)=>q-p),ref=as[Math.min(2,as.length-1)]||0,k=c.filter(b=>b.a>=.45*ref&&b.a<=2.5*ref);
 if(k.length<4)return null;
 const pk=f=>k.reduce((a,b)=>f(b)>f(a)?b:a),C=[pk(b=>-(b.x+b.y)),pk(b=>b.x-b.y),pk(b=>b.y-b.x),pk(b=>b.x+b.y)];
 if(new Set(C).size<4)return null;
 const d=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),T=d(C[0],C[1]),B=d(C[2],C[3]),Lf=d(C[0],C[2]),Rt=d(C[1],C[3]),asp=(T+B)/(Lf+Rt);
 if(T/B<.6||T/B>1.67||Lf/Rt<.6||Lf/Rt>1.67)return null;
 if(asp>1.05&&asp<2)return{sideways:1,C};
 if(asp<.5||asp>.95)return null;
 return{C}}
function findCorners(g,w,h){let found=[];
 for(const mk of masks(g,w,h)){const c=blobs(mk(),w,h),r=pickCorners(c);if(r)return{...r,found:c};if(c.length>found.length)found=c}
 return{found}}
function findSplit(g,w,h){
 for(const mk of masks(g,w,h)){const cs=blobs(mk(),w,h);if(cs.length<8)continue;
  const as=cs.map(b=>b.a).sort((p,q)=>q-p),ref=as[Math.min(5,as.length-1)],kk=cs.filter(b=>b.a>=.45*ref&&b.a<=2.5*ref).sort((p,q)=>p.x-q.x);
  if(kk.length<8)continue;
  let bi=-1,bg=0;for(let i=3;i<kk.length-4;i++){const gap=kk[i+1].x-kk[i].x;if(gap>bg){bg=gap;bi=i}}
  if(bi<0)continue;const A=kk.slice(0,bi+1),B=kk.slice(bi+1),pa=pickCorners(A),pb=pickCorners(B);
  if(pa&&pb&&!pa.sideways&&!pb.sideways)return(kk[bi].x+kk[bi+1].x)/2}
 return null}
function readBubbles(g,w,h,H,N,opts,bc){
 const inn=[],ring=[];
 for(let dx=-4.5;dx<=4.5;dx+=1.5)for(let dy=-4.5;dy<=4.5;dy+=1.5)if(dx*dx+dy*dy<=20.3)inn.push([dx,dy]);
 for(let k=0;k<16;k++){const a=k*Math.PI/8;ring.push([11*Math.cos(a),11*Math.sin(a)],[12.5*Math.cos(a),12.5*Math.sin(a)])}
 const at=(x,y)=>{const[u,v]=mp(H,x,y);return g[Math.min(h-1,Math.max(0,Math.round(v)))*w+Math.min(w-1,Math.max(0,Math.round(u)))]};
 const m=[];
 for(let q=0;q<N;q++){const row=[];for(let c=0;c<opts;c++){const[cx,cy]=bc(q,c),pr=ring.map(([dx,dy])=>at(cx+dx,cy+dy)).sort((a,b)=>a-b),pp=pr[pr.length>>1],v=inn.map(([dx,dy])=>at(cx+dx,cy+dy)).sort((a,b)=>a-b),k=Math.ceil(v.length/2);let t=0;for(let i=0;i<k;i++)t+=v[i];row.push((t/k)/Math.max(pp,1))}m.push(row)}
 return m}
function decide(m,thr,L){return m.map(r=>{const d=r.map(v=>1-v),b=Math.max(...d);if(b<=1-thr)return'-';return r.map((v,c)=>[1-v,c]).filter(([x])=>x>1-thr&&x>=.6*b).map(([,c])=>L[c]).join('')})}
const loadImg=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Could not read that image.'));i.src=URL.createObjectURL(f)});
const msg=(t,bad)=>{$('msg').textContent=t;$('msg').style.color=bad?'var(--bad)':''};
// sheet view + corrections
let pendImg=null,pendEd=[],pendHl=-1,resHl=-1;
const idb=(()=>{let d=null;const open=()=>d||(d=new Promise((ok,no)=>{const q=indexedDB.open('bsg-img',1);q.onupgradeneeded=()=>q.result.createObjectStore('i');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}));
 const tx=(m,f)=>open().then(db=>new Promise((ok,no)=>{const t=db.transaction('i',m),r=f(t.objectStore('i'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)}));
 return{put:(k,v)=>tx('readwrite',s=>s.put(v,k)),get:k=>tx('readonly',s=>s.get(k)),del:k=>tx('readwrite',s=>s.delete(k))}})();
function drawSheet(cv,img,a,key,opts,N,hl){const x=cv.getContext('2d');cv.width=600;cv.height=800;
 if(img)x.drawImage(img,0,0,600,800);
 else{x.fillStyle='#fff';x.fillRect(0,0,600,800);x.fillStyle='#000';[[45,45],[555,45],[45,755],[555,755]].forEach(([u,v])=>x.fillRect(u-15,v-15,30,30));x.strokeStyle='#000';x.lineWidth=1;x.font='11px sans-serif';x.textAlign='right';
  for(let q=0;q<N;q++){const[x0,y]=pos(q);x.fillText(q+1,x0+14,y+4);for(let c=0;c<opts;c++){const[cx,cy]=bc(q,c);x.beginPath();x.arc(cx,cy,8,0,7);x.stroke()}}}
 if(hl>=0){const[x0,y]=pos(hl);x.fillStyle='rgba(255,193,7,.35)';x.fillRect(x0-2,y-12,30+32*(opts-1)+22,24)}
 for(let q=0;q<N;q++)for(let c=0;c<opts;c++){const[cx,cy]=bc(q,c),mk=(a[q]||'').includes(L[c]),isK=(key[q]||'').includes(L[c]);
  if(mk){x.fillStyle=isK?'rgba(46,125,50,.55)':'rgba(198,40,40,.6)';x.beginPath();x.arc(cx,cy,8,0,7);x.fill()}
  if(isK){x.lineWidth=2.5;x.strokeStyle='#2e7d32';x.beginPath();x.arc(cx,cy,10,0,7);x.stroke()}}}
function rowAt(cv,e,opts){const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)*600/r.width,Y=(e.clientY-r.top)*800/r.height;
 for(let q=0;q<S.key.length;q++){const[x0,y]=pos(q);if(Math.abs(Y-y)<=12&&X>=x0-6&&X<=x0+30+32*(opts-1)+22)return q}return -1}
function picker(el,q,cur,apply){cur=cur||'-';el.innerHTML=`<span class="mut">Q${q+1}:</span>`+okL().map(c=>`<button data-l="${c}" class="${cur.includes(c)?'pri':''}">${c}</button>`).join('')+`<button data-l="-" class="${cur==='-'?'pri':''}">Blank</button>`;el.onclick=e=>{const l=e.target.dataset&&e.target.dataset.l;if(l)apply(q,l)}}
const showPend=()=>drawSheet($('cv'),pendImg,pend,S.key,S.opts,S.key.length,pendHl);
function scText(){const N=S.key.length,sc=pend.filter((a,i)=>a===S.key[i]).length;$('sc').textContent=`${sc}/${N} (${Math.round(100*sc/N)}%)`}
function pickS(q){pendHl=q;showPend();picker($('pickS'),q,pend[q]||'-',setPend)}
function setPend(q,l){const na=nextAns(pend[q]||'-',l,S.key[q]);if(na===pend[q])return;pend=pend.slice();pend[q]=na;if(!pendEd.includes(q))pendEd.push(q);scText();pickS(q)}
$('cv').onclick=e=>{if(!pend||!pendImg)return;const q=rowAt($('cv'),e,S.opts);if(q>=0)pickS(q)};
function fix(i,q,l){const r=S.res[i];if(!r)return;let a=r.a.slice();while(a.length<S.key.length)a.push('-');const na=nextAns(a[q]||'-',l,S.key[q]);if(na===a[q])return;a[q]=na;r.a=a;r.ed=[...new Set([...(r.ed||[]),q])];persist();tUI();renderRes()}
async function paintOpen(){const k=openIdx,r=S.res[k],cv=$('sv');if(!r||!cv)return;let img=null;
 try{if(r.id){const d=await idb.get(S.id+'/'+r.id);if(d){img=new Image();img.src=d;await img.decode()}}}catch(e){img=null}
 if(openIdx!==k||$('sv')!==cv)return;
 const sel=q=>{resHl=q;drawSheet(cv,img,r.a,S.key,S.opts,S.key.length,q);picker($('pickR'),q,r.a[q]||'-',(qq,l)=>fix(k,qq,l))};
 drawSheet(cv,img,r.a,S.key,S.opts,S.key.length,-1);cv.onclick=e=>{const q=rowAt(cv,e,S.opts);if(q>=0)sel(q)};if(resHl>=0)sel(resHl)}
const PU='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';let pdfP=null;
const loadPdf=()=>pdfP||(pdfP=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=PU+'pdf.min.js';sc.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=PU+'pdf.worker.min.js';ok(pdfjsLib)};sc.onerror=()=>{pdfP=null;no(Error('the PDF reader could not load, so check your internet connection'))};document.head.appendChild(sc)}));
async function pdfPage(doc,i,name){const pg=await doc.getPage(i),v0=pg.getViewport({scale:1}),vp=pg.getViewport({scale:(ALL.two?2600:1600)/Math.max(v0.width,v0.height)}),c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);
 await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
 return new File([await new Promise(r=>c.toBlob(r,'image/jpeg',.92))],name,{type:'image/jpeg'})}
let queue=[],qTotal=0,skipped=[],curF='',openIdx=-1,delArm=-1,delT=0,sortBy='q',sortDir=1;
const onPick=async e=>{const fs=[...e.target.files].sort((a,b)=>a.lastModified-b.lastModified);e.target.value='';if(!fs.length)return;
 if(!S.key.length){msg('Enter an answer key in Setup first.',1);return}
const q=[];
 try{for(const f of fs){
  if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){msg('Opening PDF\u2026');const lib=await loadPdf(),doc=await lib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;
   for(let i=1;i<=doc.numPages;i++)q.push({name:`${f.name} page ${i}`,lazy:()=>pdfPage(doc,i,`${f.name} page ${i}`)})}
  else q.push(f)}}
 catch(err){msg('Could not read that PDF: '+((err&&err.message)||'unknown error')+'. Try saving the pages as photos instead.',1);return}
 queue=q;qTotal=q.length;skipped=[];await nextSheet()};
$('file').onchange=onPick;$('files').onchange=onPick;
$('sens').value=ALL.sens||85;$('sensv').textContent=$('sens').value;$('sens').oninput=e=>{ALL.sens=+e.target.value;$('sensv').textContent=e.target.value;persist()};
$('pp').value=ALL.perPage||1;$('pp').onchange=e=>{ALL.perPage=+e.target.value;persist();renderSheet()};
$('two').checked=!!ALL.two;$('two').onchange=e=>{ALL.two=e.target.checked;persist()};
$('auto').checked=!!ALL.auto;$('auto').onchange=e=>{ALL.auto=e.target.checked;persist()};
let camStream=null,lastSaved=null;
async function camStart(){try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw{name:'Unsupported'};
 camStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:2560},height:{ideal:1920}},audio:false});
 const v=$('vid');v.srcObject=camStream;await v.play();$('camBox').hidden=false;$('camOn').hidden=true;$('cv').hidden=true;msg('Point the camera at a sheet with all 4 black squares in view, then tap Capture.')}
 catch(e){camStream=null;const emb=(()=>{try{return window.self!==window.top}catch(x){return true}})(),sec=window.isSecureContext!==false,
  why=emb?'This page is running inside another page , and browsers usually block the camera there. Open the standalone copy in its own browser tab instead.':!sec?'The camera only works on secure (https) pages.':e&&e.name==='NotAllowedError'?'The camera permission is blocked for this site. Allow the camera for this site in your browser or phone settings, then reload the page.':e&&e.name==='NotFoundError'?'No camera was found.':'The camera could not be started ('+((e&&e.name)||'unknown error')+').';
  msg(why+' Take photo and Choose photos still work.',1)}}
function camStop(){if(camStream)camStream.getTracks().forEach(t=>t.stop());camStream=null;$('vid').srcObject=null;$('camBox').hidden=true;$('camOn').hidden=false}
$('camOn').onclick=()=>{if(!S.key.length){msg('Enter an answer key in Setup first.',1);return}camStart()};
$('camOff').onclick=camStop;
$('shot').onclick=()=>{const v=$('vid');if(!v.videoWidth)return;const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);
 c.toBlob(async b=>{if(!b)return;queue=[new File([b],'camera '+new Date().toLocaleTimeString()+'.jpg',{type:'image/jpeg'})];qTotal=1;skipped=[];await nextSheet()},'image/jpeg',.92)};
$('undo').onclick=async()=>{const ls=lastSaved;if(!ls)return;lastSaved=null;$('undo').hidden=true;const t=ALL.tests.find(x=>x.id===ls.tid);if(!t)return;const i=t.res.findIndex(r=>r.id===ls.id);if(i<0)return;t.res.splice(i,1);try{await idb.del(ls.tid+'/'+ls.id)}catch(e){}persist();tUI();msg('Deleted the last saved sheet ('+ls.n+').')};
async function splitTwo(f){
 const img=await loadImg(f),W=img.naturalWidth,H=img.naturalHeight,k=Math.min(1,1100/Math.max(W,H)),w=Math.round(W*k),h=Math.round(H*k),c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,w,h);const d=x.getImageData(0,0,w,h).data,g=new Uint8Array(w*h);
 for(let i=0;i<g.length;i++)g[i]=.299*d[4*i]+.587*d[4*i+1]+.114*d[4*i+2];
 const sp=findSplit(g,w,h);if(sp==null)return[f];
 const X=Math.round(sp/k),cut=async(x0,x1,tag)=>{const cc=document.createElement('canvas');cc.width=x1-x0;cc.height=H;cc.getContext('2d').drawImage(img,x0,0,x1-x0,H,0,0,x1-x0,H);const b=await new Promise(r=>cc.toBlob(r,'image/jpeg',.92));return new File([b],`${f.name||'sheet'} ${tag}`,{type:'image/jpeg'})};
 return[await cut(0,X,'(left)'),await cut(X,W,'(right)')]}
async function nextSheet(){
 pend=null;['saveRow','skip','nm'].forEach(x=>$(x).hidden=true);$('pickS').innerHTML='';$('fixHint').hidden=true;
 if(!queue.length){if(camStream){$('cv').hidden=true;$('camBox').hidden=false;skipped=[];if(!$('msg').textContent.startsWith('Saved'))msg('Capture the next sheet.');return}if(skipped.length)msg(`Done. Skipped ${skipped.length}: ${skipped.join(', ')}`,1);return}
 $('camBox').hidden=true;$('undo').hidden=true;const it=queue.shift(),pos=qTotal-queue.length,tag=qTotal>1?`Sheet ${pos} of ${qTotal}: `:'';curF=it.name||('sheet '+pos);
 msg(tag+'Reading\u2026');
 try{let f=it.lazy?await it.lazy():it;if(ALL.two){const pr=await splitTwo(f);if(pr.length===2){f=pr[0];queue.unshift(pr[1]);qTotal++}}await scan(f)}catch(err){skipped.push(curF);msg(tag+err.message,1);$('skip').textContent=camStream?'Retake':queue.length?'Skip, next sheet':'Dismiss';$('skip').hidden=false;return}
 if(ALL.auto){await commit();await nextSheet();return}
 $('msg').textContent=tag+$('msg').textContent;
 $('save').textContent=queue.length?'\u2713 Save & next':'\u2713 Save';$('skip').textContent=queue.length?'\u2717 Discard, next sheet':'\u2717 Discard';$('skip').hidden=false;
}
$('skip').onclick=()=>{if(pend)skipped.push(curF);nextSheet()};
async function scan(f){
 const img=await loadImg(f),k=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
 const w=Math.round(img.naturalWidth*k),h=Math.round(img.naturalHeight*k),cv=$('cv');
 cv.hidden=false;cv.width=w;cv.height=h;
 const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);
 const px=ctx.getImageData(0,0,w,h).data,g=new Uint8Array(w*h);
 for(let i=0;i<g.length;i++)g[i]=.299*px[4*i]+.587*px[4*i+1]+.114*px[4*i+2];
 const fc=findCorners(g,w,h);
 if(!fc.C||fc.sideways){
  if(!fc.sideways){ctx.lineWidth=4;ctx.strokeStyle='#ff9800';fc.found.forEach(b=>{ctx.beginPath();ctx.arc(b.x,b.y,Math.sqrt(b.a)*.9,0,7);ctx.stroke()})}
  throw Error(fc.sideways?'The sheet looks sideways. Turn the page or phone so the sheet is upright and try again.':'Could not find all 4 black corner squares (orange circles show what was found). Make sure none are covered, cut off, or in a shadow, and the whole sheet is in view.'+(ALL.two?' With two sheets in one photo, both sheets must be fully in view.':''))}
 const H=homog([[45,45],[555,45],[45,755],[555,755]],fc.C.map(b=>[b.x,b.y])),N=S.key.length,thr=(ALL.sens||85)/100;
 const m=readBubbles(g,w,h,H,N,S.opts,bc),ans=decide(m,thr,L),chk=[];
 m.forEach((r,q)=>{const lo=Math.min(...r);if((ans[q].length>1&&S.key[q].length===1)||Math.abs(lo-thr)<.07)chk.push(q+1)});
 const rc=document.createElement('canvas');rc.width=600;rc.height=800;
 {const rx=rc.getContext('2d'),ri=rx.createImageData(600,800),gg=(x,y)=>g[Math.min(h-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x))];
  for(let j=0;j<800;j++)for(let i=0;i<600;i++){const[u,v]=mp(H,i,j),x0=Math.floor(u),y0=Math.floor(v),fx=u-x0,fy=v-y0,val=(gg(x0,y0)*(1-fx)+gg(x0+1,y0)*fx)*(1-fy)+(gg(x0,y0+1)*(1-fx)+gg(x0+1,y0+1)*fx)*fy,o=4*(j*600+i);ri.data[o]=ri.data[o+1]=ri.data[o+2]=val;ri.data[o+3]=255}
  rx.putImageData(ri,0,0)}
 pendImg=rc;pendEd=[];pendHl=-1;
 pend=ans.slice();showPend();$('pickS').innerHTML='';$('fixHint').hidden=false;
 const nc=$('nm'),nx=nc.getContext('2d'),oi=nx.createImageData(636,90);
 for(let j=0;j<90;j++)for(let i=0;i<636;i++){const[u,v]=mp(H,76+i/2,57+j/2),xx=Math.min(w-1,Math.max(0,Math.round(u))),yy=Math.min(h-1,Math.max(0,Math.round(v))),s=4*(yy*w+xx),o=4*(j*636+i);oi.data[o]=px[s];oi.data[o+1]=px[s+1];oi.data[o+2]=px[s+2];oi.data[o+3]=255}
 nx.putImageData(oi,0,0);nc.hidden=false;
 const sc=ans.filter((a,i)=>a===S.key[i]).length,bl=ans.filter(a=>a==='-').length,mu=ans.filter((a,i)=>a.length>1&&S.key[i].length===1).length;
 $('sc').textContent=`${sc}/${N} (${Math.round(100*sc/N)}%)`;
 $('name').value=nextName();$('saveRow').hidden=false;
 msg(`Graded against "${S.n}".${bl?' '+bl+' blank.':''}${mu?' '+mu+' with multiple marks (counted wrong).':''}${chk.length?' Check the paper for: Q'+chk.join(', Q')+'.':''}`);
}
async function commit(){if(!pend)return;const rec={id:uid(),ed:pendEd.slice()},sd=(()=>{const t2=document.createElement('canvas');t2.width=420;t2.height=560;t2.getContext('2d').drawImage(pendImg,0,0,420,560);return t2.toDataURL('image/jpeg',.55)})(),tid=S.id,t=document.createElement('canvas');t.width=420;t.height=59;t.getContext('2d').drawImage($('nm'),0,0,420,59);Object.assign(rec,{n:$('name').value.trim()||'Student '+(S.res.length+1),a:pend,i:t.toDataURL('image/jpeg',.6)});S.res.push(rec);lastSaved={tid,id:rec.id,n:rec.n};$('undo').textContent='\u21a9 Undo: delete this sheet ('+rec.n+')';$('undo').hidden=false;persist();tUI();pend=null;$('saveRow').hidden=true;$('cv').hidden=true;$('nm').hidden=true;if(!queue.length)msg(`Saved (${S.res.length} so far).${nextName()?' Next up: '+nextName()+'.':''} Ready for the next sheet.`);
 try{await idb.put(tid+'/'+rec.id,sd)}catch(e){msg('Saved, but the sheet picture could not be stored on this device.',1)}}
$('save').onclick=async()=>{await commit();await nextSheet()};
// results
const score=r=>{let s=0;for(let i=0;i<S.key.length;i++)if(r.a[i]===S.key[i])s++;return s};
function renderRes(){
 const n=S.res.length,N=S.key.length,el=$('rbody');armed=false;delArm=-1;if(openIdx>=n)openIdx=-1;
 if(!n){el.innerHTML='<p class="mut">No graded sheets yet.</p>';return}
 const sc=S.res.map(score),mean=sc.reduce((a,b)=>a+b,0)/n;
 const ord=S.res.map((r,i)=>[r,sc[i]]).sort((a,b)=>b[1]-a[1]),g=Math.max(1,Math.round(n*.27)),up=ord.slice(0,g),lo=ord.slice(-g);
 let h=`<p><b>${n}</b> students · mean <b>${mean.toFixed(1)}/${N}</b> (${(100*mean/N).toFixed(0)}%) · high ${Math.max(...sc)} · low ${Math.min(...sc)}</p>`;
 const rows=[],hd=(k,t)=>`<th data-s="${k}" style="cursor:pointer;text-decoration:underline">${t}${sortBy===k?(sortDir>0?' ▲':' ▼'):''}</th>`;
  h+='<div class="sc"><table><tr>'+hd('q','Q')+'<th>Key</th>'+hd('p','% ✓')+'<th>% ✗</th>'+okL().map(c=>`<th>${c}</th>`).join('')+hd('d','D')+'</tr>';
 for(let q=0;q<N;q++){
  const k=S.key[q],cnt={A:0,B:0,C:0,D:0,E:0};let ok=0;
  S.res.forEach(r=>{const a=r.a[q];[...(a||'')].forEach(c=>{if(c in cnt)cnt[c]++});if(a===k)ok++});
  const p=ok/n,d=up.filter(x=>x[0].a[q]===k).length/g-lo.filter(x=>x[0].a[q]===k).length/g;
  const cls=n<6?'':d<.2?'bad':d<.4?'warn':'ok';
  rows.push({q,p,d,h:`<tr><td>${q+1}</td><td>${fmt(k)}</td><td>${(p*100).toFixed(0)}</td><td>${(100-p*100).toFixed(0)}</td>${okL().map(c=>`<td class="${k.includes(c)?'k':''}">${(100*cnt[c]/n).toFixed(0)}</td>`).join('')}<td class="${cls}">${n<6?'–':d.toFixed(2)}</td></tr>`});
 }
 rows.sort((a,b)=>sortDir*(sortBy==='q'?a.q-b.q:sortBy==='p'?a.p-b.p:a.d-b.d)||a.q-b.q);h+=rows.map(r=>r.h).join('');h+='</table></div><p class="mut">Tap the underlined headings (Q, % ✓, D) to sort the table; tap again to reverse. % ✗ includes blank and multiple-mark answers. A–E columns show the percent choosing each option (key in green). D = percent correct in the top 27% of scorers minus the bottom 27%; it needs about 6+ students to mean much. Under 0.20 (red) means the item may be flawed, miskeyed, or too easy or hard to separate students.</p>';
 const det=r=>{const ed=q=>(r.ed||[]).includes(q)?' \u270e':'';let ok=0,wr=0,bl=0;const ch=[];for(let q=0;q<N;q++){const a=r.a[q]||'-',k=S.key[q];
  if(a===k){ok++;ch.push(`<span class="chip g">${q+1}. ${fmt(a)} \u2713${ed(q)}</span>`)}
  else{if(a==='-')bl++;else wr++;ch.push(`<span class="chip r">${q+1}. ${fmt(a)} \u2717 (key ${fmt(k)})${ed(q)}</span>`)}}
  return `<div class="det"><b>${ok} right \u00b7 ${wr} wrong \u00b7 ${bl} blank</b> <span class="mut">(a question counts only if exactly the right letters are marked)</span><div class="chips">${ch.join('')}</div><canvas id="sv" style="width:100%;max-width:520px;background:#fff;display:block;margin:10px auto 0"></canvas><div id="pickR" class="row pick"></div><p class="mut">Tap a row on the sheet to correct that answer. ${(r.ed||[]).length?'\u270e = corrected by you.':''}</p></div>`};
 h+='<h3>Students</h3><p class="mut">Tap a student to see each question: their answer, right or wrong, and the key.</p>'+S.res.map((r,i)=>`<div class="li" data-open="${i}"><div>${i===openIdx?'\u25be':'\u25b8'} ${esc(r.n)}${r.i?`<img src="${r.i}" alt="name strip" style="display:block;width:260px;max-width:100%;background:#fff;border-radius:6px;margin-top:4px">`:''}</div><span>${sc[i]}/${N} (${Math.round(100*sc[i]/N)}%) <button data-del="${i}">\u2715</button></span></div>${i===openIdx?det(r):''}`).join('');
 h+='<div class="row"><button id="dcsv" class="pri">Download CSV</button><button id="dhtml">Download report with name pictures</button></div><p id="dlmsg" class="mut"></p><div class="row"><button id="cp">Copy scores</button><button id="clr">Clear all</button></div>';
 el.innerHTML=h;if(openIdx>=0)paintOpen();
}
$('rbody').onclick=async e=>{const t=e.target;
 if(t.dataset.s){const k=t.dataset.s;if(sortBy===k)sortDir=-sortDir;else{sortBy=k;sortDir=1}renderRes()}
 else if(t.dataset.del!==undefined){const i=+t.dataset.del;
  if(delArm!==i){delArm=i;t.textContent='Delete?';t.style.color='var(--bad)';clearTimeout(delT);delT=setTimeout(renderRes,3000);return}
  clearTimeout(delT);delArm=-1;const dr=S.res.splice(i,1)[0];if(dr&&dr.id)idb.del(S.id+'/'+dr.id).catch(()=>{});openIdx=-1;resHl=-1;persist();tUI();renderRes()}
 else if(t.id==='cp'){const tx=S.res.map(r=>`${r.n}\t${score(r)}\t${S.key.length}`).join('\n');try{await navigator.clipboard.writeText(tx);t.textContent='Copied'}catch(er){t.textContent='Copy blocked here'}}
 else if(t.id==='dcsv'||t.id==='dhtml'){
  const m=$('dlmsg'),isC=t.id==='dcsv',nm=S.n.replace(/[^\w\- ]+/g,'').trim()||'test';
  try{const fn=nm+(isC?'.csv':'-report.html'),dt=isC?'\ufeff'+mkCSV():mkHTML(),a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([dt],{type:isC?'text/csv;charset=utf-8':'text/html;charset=utf-8'}));a.download=fn;document.body.appendChild(a);a.click();a.remove();m.textContent='Downloaded.'}
  catch(er){m.textContent='Could not save the file here.'}}
 else if(t.id==='clr'){if(!armed){armed=true;t.textContent='Tap again to confirm'}else{S.res.forEach(r=>{if(r.id)idb.del(S.id+'/'+r.id).catch(()=>{})});S.res=[];openIdx=-1;persist();tUI();renderRes()}}
 else{const row=t.closest('[data-open]');if(row){const i=+row.dataset.open;openIdx=openIdx===i?-1:i;resHl=-1;renderRes()}}};
// export
let DL=null;
function calc(){const n=S.res.length,N=S.key.length,sc=S.res.map(score),ord=S.res.map((r,i)=>[r,sc[i]]).sort((a,b)=>b[1]-a[1]),g=Math.max(1,Math.round(n*.27)),up=ord.slice(0,g),lo=ord.slice(-g),O=okL(),rows=[];
 for(let q=0;q<N;q++){const k=S.key[q],cnt={};O.forEach(c=>cnt[c]=0);let ok=0;S.res.forEach(r=>{const a=r.a[q];[...(a||'')].forEach(c=>{if(c in cnt)cnt[c]++});if(a===k)ok++});
  const d=up.filter(x=>x[0].a[q]===k).length/g-lo.filter(x=>x[0].a[q]===k).length/g;
  rows.push({q:q+1,k,p:100*ok/n,cnt:O.map(c=>100*cnt[c]/n),d:n>=6?d:null})}
 return{n,N,sc,rows,O}}
const csv=a=>a.map(r=>r.map(v=>{v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\r\n');
const safe=n=>/^[=+\-@]/.test(n)?"'"+n:n;
function mkCSV(){const c=calc(),N=c.N,qs=Array.from({length:N},(_,i)=>'Q'+(i+1)),
 rows=[['Test',safe(S.n)],['Answers','- = blank; A+C = both A and C marked'],[],['Student','Score','Total','Percent',...qs],['KEY','','','',...S.key.map(k=>k.split('').join('+'))]];
 S.res.forEach((r,i)=>rows.push([safe(r.n),c.sc[i],N,Math.round(100*c.sc[i]/N),...qs.map((_,q)=>{const a=r.a[q];return a==null||a===''?'-':a==='-'||a==='*'?a:a.split('').join('+')})]));
 rows.push([],['Question','Key','% correct','% incorrect',...c.O.map(x=>'% chose '+x),'Discrimination (D)']);
 c.rows.forEach(r=>rows.push([r.q,r.k,r.p.toFixed(0),(100-r.p).toFixed(0),...r.cnt.map(v=>v.toFixed(0)),r.d==null?'':r.d.toFixed(2)]));
 return csv(rows)}
function mkHTML(){const c=calc(),N=c.N;
 let h=`<!doctype html><meta charset="utf-8"><title>${esc(S.n)}</title><style>body{font:14px system-ui,sans-serif;margin:20px;color:#111}table{border-collapse:collapse;margin:12px 0}td,th{border:1px solid #bbb;padding:4px 8px;text-align:center}img{width:240px;display:block}</style><h1>${esc(S.n)}</h1><p>${c.n} students. Key: ${esc(keyStr())}</p><table><tr><th>Student</th><th>Name on sheet</th><th>Score</th><th>%</th></tr>`;
 S.res.forEach((r,i)=>h+=`<tr><td>${esc(r.n)}</td><td>${r.i?`<img src="${r.i}">`:''}</td><td>${c.sc[i]}/${N}</td><td>${Math.round(100*c.sc[i]/N)}</td></tr>`);
 h+='</table><h2>Question statistics</h2><table><tr><th>Q</th><th>Key</th><th>% correct</th><th>% incorrect</th>'+c.O.map(x=>`<th>${x}</th>`).join('')+'<th>D</th></tr>';
 c.rows.forEach(r=>h+=`<tr><td>${r.q}</td><td>${fmt(r.k)}</td><td>${r.p.toFixed(0)}</td><td>${(100-r.p).toFixed(0)}</td>${r.cnt.map(v=>`<td>${v.toFixed(0)}</td>`).join('')}<td>${r.d==null?'–':r.d.toFixed(2)}</td></tr>`);
 return h+'</table>'}
// multiple tests
function tUI(){$('tsel').innerHTML=ALL.tests.map((t,i)=>`<option value="${i}">${esc(t.n)} (${t.res.length})</option>`).join('');$('tsel').value=ALL.cur;$('tname').value=S.n}
function sw(i){ALL.cur=i;S=ALL.tests[i];pend=null;queue=[];openIdx=-1;resHl=-1;['saveRow','cv','nm'].forEach(x=>$(x).hidden=true);msg('');
 $('key').value=keyStr();$('opts').value=S.opts;$('roster').value=S.ro.join('\n');rosterSet();keyInfo();kgrid();persist();tUI();show(tabs.find(x=>!$(x).hidden))}
$('tsel').onchange=e=>sw(+e.target.value);
$('tname').oninput=e=>{S.n=e.target.value;persist();const o=$('tsel').selectedOptions[0];if(o)o.textContent=`${S.n} (${S.res.length})`};
$('tnew').onclick=()=>{ALL.tests.push(newTest('Test '+(ALL.tests.length+1)));sw(ALL.tests.length-1);show('setup')};
let dArm=false;
$('tdel').onclick=e=>{const b=e.target,reset=t=>setTimeout(()=>{dArm=false;b.textContent='Delete'},t);
 if(ALL.tests.length<2){b.textContent='Keep 1 test';reset(1500);return}
 if(!dArm){dArm=true;b.textContent='Tap again';reset(2500);return}
 dArm=false;b.textContent='Delete';S.res.forEach(r=>{if(r.id)idb.del(S.id+'/'+r.id).catch(()=>{})});ALL.tests.splice(ALL.cur,1);sw(Math.max(0,ALL.cur-1))};
tUI();kgrid();
show('setup');
document.querySelector('.versions a').addEventListener('click',event=>{
 if(pend&&!confirm('Leave without saving this sheet?'))event.preventDefault()
})
document.getElementById('classicPrint').onclick=()=>window.print()
