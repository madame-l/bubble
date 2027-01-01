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
 <text x="55" y="165" font-size="14">Print your name clearly. Fill one circle per assigned row. Erase changes fully.</text>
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
function readSheet(src,tests){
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
  const multiple=second>.21&&second>=first*.62
  const reason=good<row.length*.6?'Check alignment':multiple?'Multiple marks':first<.13?'Blank or very faint':first<.4?'Light mark':second>.135?'Possible erasure':''
  if(reason){flags.push(i);reasons[i]=reason}
  return first>=.205&&!multiple?test.opts[scores.indexOf(first)]:''
 })
 if(aligned<total*.63)throw Error('Bubble positions do not line up. Flatten the sheet and take a closer, sharper photo from directly above.')
 const crop=canvas(618,72)
 crop.getContext('2d').drawImage(out,171,119,618,72,0,0,618,72)
 return {test,centered,flags,reasons,answers,out,crop}
}
