const range=n=>Array.from({length:n},(_,i)=>i)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function positions(t){
 const cols=Math.ceil(t.n/25), rows=Math.ceil(t.n/cols), w=736/cols
 return range(t.n).map(i=>Array.from(t.opts,(_,j)=>[
  cols===1&&!t.centered?94+43*j:32+w*(Math.floor(i/rows)+.5)+16+(j-(t.opts.length-1)/2)*Math.min(43,(w-39)/t.opts.length),
  218+(i%rows)*Math.min(49,730/Math.max(1,rows-1))]))
}
// Identical paper for every test sharing this layout. Keep accepting legacy test codes.
function template(t){
 const id=((t.n*8+t.opts.length+(t.opts==="AB"?2048:0)+(t.n<=25&&!t.centered?1024:0))*2654435761) & 0xffffff
 return {...t,id,title:t.showTitle?(t.title.trim()||'Title Test'):'',standard:true}
}
const code=t=>'111010'+t.id.toString(2).padStart(24,'0')+'00101'
function sheet(t){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1020" font-family="Inter,Arial,sans-serif" font-size="16">
 <rect width="800" height="1020" fill="white"/>
 ${[30,770].flatMap(x=>[30,990].map(y=>`<rect x="${x-11}" y="${y-11}" width="22" height="22"/>`)).join('')}
 <text x="55" y="60" font-size="${Math.min(29,680/(t.title.length*.88))}" font-weight="600">${esc(t.title)}</text>
 <path fill="none" d="M55 75H745V134H55Z M110 75V134 M530 75V134 M585 75V134 M55 184H745" stroke="black"/>
 <g text-anchor="middle" font-size="14" font-weight="500">
  <text x="82.5" y="110">Name</text><text x="557.5" y="110">Date</text>
 </g>
 <text x="55" y="165" font-size="14">Print your name clearly. Fill assigned circles completely. Erase changes fully.</text>
 ${positions(t).map((row,i)=>`<text text-anchor="end" x="${row[0][0]-21}" y="${row[0][1]+5}" font-size="14">${i+1}</text>`+row.map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="11" stroke="black" fill="none"/><text x="${x}" y="${y+4}" font-size="11" fill="#888" text-anchor="middle">${t.opts[j]}</text>`).join('')).join('')}
 ${Array.from(code(t),(b,i)=>b==='1'?`<rect x="${190+i*12-5}" y="982" width="10" height="16"/>`:'').join('')}
 <text x="740" y="995" font-size="12" text-anchor="end">Bubble / ${t.standard?t.n+' · '+t.opts:t.id}</text></svg>`
}
function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
// Map page coordinates onto the four photographed registration marks.
function transform([a,b,c,d]){
 const u=b.x-c.x,v=d.x-c.x,w=a.x-b.x+c.x-d.x
 const l=b.y-c.y,m=d.y-c.y,n=a.y-b.y+c.y-d.y
 const g=(w*m-v*n)/(u*m-v*l),h=(u*n-w*l)/(u*m-v*l)
 return (x,y)=>{
  const s=(x-30)/740,t=(y-30)/960,z=1+g*s+h*t
  const f=k=>((b[k]*(1+g)-a[k])*s+(d[k]*(1+h)-a[k])*t+a[k])/z
  return [f('x'),f('y')]
 }
}
function readSheet(src,tests,sensitivity=85){
 const W=src.width,H=src.height,N=W*H, pixels=src.getContext('2d').getImageData(0,0,W,H).data
 const gray=new Uint8Array(N),seen=new Uint8Array(N),queue=new Int32Array(N),marks=[]
 for(let i=0;i<N;i++)gray[i]=(pixels[i*4]+pixels[i*4+1]*2+pixels[i*4+2])/4
 // Estimate white paper in overlapping neighborhoods. Percentile samples
 // ignore the black ink and limit the influence of highlights.
 const step=Math.max(18,Math.round(Math.max(W,H)/28)),nx=Math.ceil(W/step)+1,ny=Math.ceil(H/step)+1
 const white=new Float32Array(nx*ny)
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const samples=[]
  for(let y=Math.max(0,(j-1)*step);y<Math.min(H,(j+1)*step);y+=3)
   for(let x=Math.max(0,(i-1)*step);x<Math.min(W,(i+1)*step);x+=3)samples.push(gray[y*W+x])
  samples.sort((a,b)=>a-b)
  white[j*nx+i]=Math.max(32,samples[Math.floor(samples.length*.83)]||255)
 }
 for(let y=0;y<H;y++){
  const j=Math.floor(y/step),v=y/step-j
  for(let x=0;x<W;x++){
   const i=Math.floor(x/step),u=x/step-i,k=j*nx+i
   const bg=(1-v)*((1-u)*white[k]+u*white[k+1])+v*((1-u)*white[k+nx]+u*white[k+nx+1])
   gray[y*W+x]=Math.min(255,Math.round(250*gray[y*W+x]/bg))
  }
 }
 const get=(x,y)=>x<0||y<0||x>=W-.5||y>=H-.5?255:gray[Math.round(y)*W+Math.round(x)]
 let map,test,centered=false
 for(const threshold of [132,182,86]){
 seen.fill(0);marks.length=0
 for(let i=0;i<N;i++){
  if(seen[i]||gray[i]>threshold)continue
  let left=W,right=0,top=H,bottom=0,X=0,Y=0,size=1
  seen[i]=1;queue[0]=i
  for(let j=0;j<size;j++){
   const k=queue[j],x=k%W,y=Math.floor(k/W)
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);X+=x;Y+=y
   for(const q of [k-1,k+1,k-W,k+W])if(!seen[q]&&gray[q]<=threshold){seen[q]=1;queue[size++]=q}
  }
  const w=right-left+1,h=bottom-top+1
  if(w>=8&&h>=8&&w/h>.55&&w/h<1.8&&size>w*h*.48&&size<N*.004)marks.push({x:X/size,y:Y/size,size})
 }
 marks.sort((a,b)=>b.size-a.size)
 // Try similarly sized marks near each corner. Require a full code match.
 const groups=[[0,0],[W,0],[W,H],[0,H]].map(([x,y])=>marks.slice(0,48).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,4))
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 search:for(const a of groups[0])for(const b of groups[1])for(const c of groups[2])for(const d of groups[3]){
  const corners=[a,b,c,d],sizes=corners.map(p=>p.size)
  if(new Set(corners).size<4||Math.max(...sizes)>4*Math.min(...sizes))continue
  if(dist(a,b)<W*.32||dist(b,c)<H*.32||dist(c,d)<W*.32||dist(d,a)<H*.32)continue
  for(let r=0;r<4;r++){
   const [tl,tr,br,bl]=corners,aspect=(dist(tl,tr)+dist(bl,br))/(dist(tl,bl)+dist(tr,br))
   if(aspect>.52&&aspect<1.06){
    map=transform(corners)
    const bits=range(35).map(i=>{
     let votes=0
     for(const dy of [-4,0,4])for(const dx of [-2,0,2])if(get(...map(190+i*12+dx,990+dy))<threshold+12)votes++
     return votes>=5?1:0
    }).join('')
    test=tests.find(t=>code(t)===bits||code(template(t))===bits)
    if(!test)test=tests.find(t=>t.n<=25&&code(template({...t,centered:true}))===bits)
    if(test){
     centered=test.n<=25&&code(template(test))!==bits
     if(test.n<=25&&code(test)===bits){
      // Early test-specific codes did not encode the alignment.
      const edgeCount=mode=>positions({...test,centered:mode}).slice(0,6).flat().reduce((n,[x,y])=>{
       for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const sample=r=>get(...map(x+dx*r,y+dy*r))
        if(sample(14)-Math.min(sample(10),sample(11),sample(12))>25)n++
       }
       return n
      },0)
      centered=edgeCount(true)>=edgeCount(false)
     }
     break search
    }
   }
   corners.push(corners.shift())
  }
 }
 if(test)break
 }
 if(!test)throw Error('Check the selected test and sheet size. Include all four black squares and the complete bottom code. Move closer or reduce glare and try again.')
 const out=canvas(1200,1530),ctx=out.getContext('2d'),img=ctx.createImageData(1200,1530)
 for(let i=0;i<1200*1530;i++){
  const p=get(...map(i%1200/1.5,Math.floor(i/1200)/1.5))
  img.data[4*i]=img.data[4*i+1]=img.data[4*i+2]=p;img.data[4*i+3]=255
 }
 ctx.putImageData(img,0,0)
 // Reject bent pages when printed rings no longer align with the sampling grid.
 let aligned=0,total=0
 const ring=range(24).map(i=>[Math.cos(i*Math.PI/12),Math.sin(i*Math.PI/12)])
 const flags=[],reasons={},answers=positions({...test,centered}).map((row,i)=>{
  let good=0
  const scores=row.map(([x,y])=>{
   let ink=0
   const paper=[],center=[]
   for(const [dx,dy] of ring){
    const white=get(...map(x+14*dx,y+14*dy))
    paper.push(white)
    const edge=Math.min(...[10,11,12].map(r=>get(...map(x+r*dx,y+r*dy))))
    if(white-edge>25)ink++
   }
   if(ink>=9){aligned++;good++}
   total++
   for(let a=-8;a<=8;a++)for(let b=-8;b<=8;b++)if(a*a+b*b<=64)center.push(get(...map(x+a,y+b)))
   center.sort((a,b)=>a-b);paper.sort((a,b)=>a-b)
   // Combine coverage with the darker half so off-center pencil fills register.
   const bg=Math.max(1,paper[13])
   const shade=center.reduce((s,v,k)=>s+Math.max(0,1-v/bg)*(k<98?1.35:.65),0)/center.length
   return shade
  })
  const [first,second]=[...scores].sort((a,b)=>b-a)
  const threshold=.205+(85-sensitivity)*.007
  const multiple=second>threshold&&second>=first*.62
  const multi=test.key?.[i]?.length>1
  const reason=good<row.length*.6?'Check alignment':multiple&&!multi?'Multiple marks':first<.13?'Blank or very faint':first<.4?'Light mark':second>.135&&!multi?'Possible erasure':''
  if(reason){flags.push(i);reasons[i]=reason}
  if(multi)return Array.from(test.opts).filter((_,j)=>scores[j]>=threshold&&scores[j]>=first*.62).join('')
  return first>=threshold&&!multiple?test.opts[scores.indexOf(first)]:''
 })
 if(aligned<total*.63)throw Error('Bubble positions do not line up. Flatten the sheet and take a closer, sharper photo from directly above.')
 const crop=canvas(618,72)
 crop.getContext('2d').drawImage(out,171,119,618,72,0,0,618,72)
 return {test,centered,flags,reasons,answers,out,crop}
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

// PDF pages are rasterized one at a time, on this device.
async function openDocument(file){
 const pdf=await import('./pdf.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 return pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,enableXfa:false}).promise
}
async function renderPage(doc,i){
 const page=await doc.getPage(i+1)
 try{
  const {width,height}=page.getViewport({scale:1})
  const viewport=page.getViewport({scale:Math.min(2500/Math.max(width,height),2000/Math.min(width,height))})
  const c=canvas(Math.ceil(viewport.width),Math.ceil(viewport.height))
  await page.render({canvasContext:c.getContext('2d'),viewport}).promise
  return c
 }finally{page.cleanup();if(i===doc.numPages-1)await doc.destroy()}
}

function splitSheets(src){
 const {width:w,height:h}=src
 if(w<h)throw Error('For two sheets, rotate the page so the two names are at the top.')
 const g=grayPixels(src)
 const x=Math.round(findSplit(g,w,h)||w/2)
 return [[0,x],[x,w-x]].map(([left,width])=>{
  const c=canvas(width,h)
  c.getContext('2d').drawImage(src,left,0,width,h,0,0,width,h)
  return {half:c}
 })
}
function grayPixels(c){
 const p=c.getContext('2d').getImageData(0,0,c.width,c.height).data
 const g=new Uint8Array(c.width*c.height)
 for(let i=0;i<g.length;i++)g[i]=(p[i*4]+2*p[i*4+1]+p[i*4+2])/4
 return g
}
// Original paper has no footer ID. Verify its larger squares, circle spacing
// and orientation before allowing the current key to be used.
function readOriginal(c,test,sensitivity){
 if(test.opts==='TF'||(test.total??test.n)>50)throw Error('Original sheets use A–E and at most 50 rows.')
 const {width:w,height:h}=c,g=grayPixels(c),{C,sideways}=findCorners(g,w,h)
 if(!C||sideways)throw Error('Use an upright original sheet with four black squares.')
 const area=Math.abs((C[1].x-C[0].x)*(C[2].y-C[0].y)-(C[1].y-C[0].y)*(C[2].x-C[0].x))
 if(C.reduce((s,p)=>s+p.a,0)/area<.005)throw Error('This looks like a new sheet. Check the template size and choices.')
 const H=homog([[45,45],[555,45],[45,755],[555,755]],C.map(p=>[p.x,p.y]))
 const point=(i,j)=>[110+(i>=25?250:0)+32*j,130+i%25*24]
 const n=test.total??test.n,options=test.opts.length
 const at=(x,y)=>{const [u,v]=mp(H,x,y);return g[Math.round(v)*w+Math.round(u)]??255}
 const ring=(i,j)=>{
  const [x,y]=point(i,j)
  let edges=0
  for(let k=0;k<20;k++){
   const dx=Math.cos(k*Math.PI/10),dy=Math.sin(k*Math.PI/10)
   const sample=r=>at(x+dx*r,y+dy*r)
   if(sample(11)-Math.min(sample(7),sample(8),sample(9))>24)edges++
  }
  return edges>=8
 }
 const scores=readBubbles(g,w,h,H,n,options,point)
 const answers=Array(test.n).fill(''),flags=[],reasons={}
 let aligned=0,extra=0
 scores.forEach((row,i)=>{
  const found=row.filter((_,j)=>ring(i,j)).length
  aligned+=found
  if(options<5&&ring(i,options))extra++
  const marks=row.map(v=>1-v),top=Math.max(...marks),threshold=1-sensitivity/100
  answers[i]=Array.from(test.opts).filter((_,j)=>marks[j]>threshold&&marks[j]>=.6*top).join('')
  const why=found!==options?'Check alignment':!answers[i]?'Blank':answers[i].length>1&&test.key[i]?.length<2?'Multiple marks':marks.some(v=>Math.abs(v-threshold)<.065)?'Light mark or erasure':''
  if(why){flags.push(i);reasons[i]=why}
 })
 if(aligned<n*options*.76||extra>n*.5)throw Error('Original sheet does not line up. Check answer choices and orientation.')
 const out=canvas(1200,1530),ctx=out.getContext('2d'),img=ctx.createImageData(1200,1530)
 for(let i=0;i<1200*1530;i++){
  const v=at((i%1200)/2,Math.floor(i/1200)*800/1530)
  img.data[i*4]=img.data[i*4+1]=img.data[i*4+2]=v;img.data[i*4+3]=255
 }
 ctx.putImageData(img,0,0)
 const crop=canvas(604,64)
 crop.getContext('2d').drawImage(out,168,122,604,64,0,0,604,64)
 return {test,answers,flags,reasons,crop,out,original:true}
}
