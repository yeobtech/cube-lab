// npm install playwright, then npx playwright install chromium and node test.cjs
(async()=>{const B=await (process.env.IPHONE==="webkit"?require("playwright").webkit:require("playwright").chromium).launch(process.env.EDGE_PATH?{executablePath:process.env.EDGE_PATH}:{}),local=require('node:url').pathToFileURL(require('node:path').join(__dirname,'index.html')).href,evidence=require('node:fs').mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'cube-check-'))+'/',out=console.log,errs=[],mk=async(w=1280,h=800,touch=false)=>{let p=await B.newPage({viewport:{width:w,height:h},hasTouch:touch});p.on('pageerror',e=>errs.push(e.message));await p.goto(local);return p},click=async(p,s)=>tapControl(p.locator(s),{timeout:4000}),tapText=async(p,t)=>p.getByText(t,{exact:true}).click({timeout:1700}),status=async p=>p.evaluate(()=>[level+1,S.done,count(),S.msg]),gotoN=async(p,n)=>{await p.goto(local+'#'+n);await p.waitForFunction(n=>document.querySelector('#title').textContent.includes(n+'단계'),n,{timeout:1600})},answers=[[0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,3,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,3,2,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,2,0,0,0,0,1,4,2,1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,4,1,1,0,0,0,1,0,3,0,0,0,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,3,1,1,2,0,0,1,0,0,4,0,0,2,0,0,1,0,0,5,1,1,1,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,5,1,1,1,0,0,1,0,4,1,0,0,2,1,1,1,0,0,1,1,1,3,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,2,1,0,0,0,3,0,0,0,0,0,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,2,1,1,1,0,0,1,0,0,2,0,0,4,1,0,3,0,0,0,1,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,3,1,1,1,0,0,1,0,0,2,0,0,1,1,5,1,0,0,0,2,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,5,1,1,3,1,0,1,0,0,0,1,0,2,0,0,0,4,0,1,1,2,1,0,0,0,0,0,0,0],[0,0,1,1,0,0,0,3,1,2,1,0,0,1,0,0,5,1,0,4,1,0,1,1,0,0,1,3,2,0,0,0,0,1,0,0]];
const check=(x,msg)=>{if(!x)throw Error(msg)};

// IPHONE=1 runs all lessons with touch. IPHONE=webkit uses WebKit taps
// and mouse drags because Playwright WebKit exposes only single taps.
const mobile=!!process.env.IPHONE
const tapControl=(el,options)=>mobile?el.tap(options):el.click(options)
const prepare=async(p,selector)=>{
 if(mobile)await p.locator(selector).scrollIntoViewIfNeeded()
}
const swipe=async(p,selector,dx,dy)=>{
 await prepare(p,selector)
 const b=await p.locator(selector).boundingBox(),x=b.x+(b.width-dx)/2,y=b.y+b.height/2
 if(mobile&&process.env.IPHONE!=='webkit'){
  const session=await p.context().newCDPSession(p)
  try{
   for(let i=0;i<=6;i++){await p.waitForTimeout(45);await session.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':'touchMove',touchPoints:[{x:x+dx*i/6,y:y+dy*i/6}]})}
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }finally{await session.detach();await p.waitForFunction(()=>!drag&&!grab);await p.waitForTimeout(800)}
 }else{
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:4});await p.mouse.up()
 }
}
async function checkLayers(p,btn){
 const seen=new Set()
 for(let z of [1,3,2]){
  await btn(p,z+'층')
  seen.add(z)
  let actual=await p.locator('#sideBody figure').evaluateAll(figs=>figs.map(f=>[f.textContent,f.querySelectorAll('rect:not([fill="#fafcfc"])').length]))
  let desired=[8,4,2].map((n,i)=>seen.has(i+1)?[(i+1)+'층'+n+'개',n]:[(i+1)+'층 · ?',0])
  check(JSON.stringify(actual)===JSON.stringify(desired),'28층 그림 '+JSON.stringify(actual))
  check(await p.evaluate(z=>S.layer===z&&surfaces.filter(o=>o.side===36).length===[8,4,2][z-1],z),'28 모형 '+z)
 }
}

const at=async(p,j,t=false)=>{
await prepare(p,"#space canvas");let xy=await p.evaluate(j=>{
let b=canvas.getBoundingClientRect();if(S.view===0){let d=Math.min((canvas.clientWidth-50)/8.5,(canvas.clientHeight-48)/6);return [b.x+b.width/2+(j%6-2.5)*d,b.y+b.height/2+(2.5-Math.floor(j/6))*d]}
ctx.save();ctx.resetTransform()
for(let y=8;y<b.height-5;y+=4)for(let x=8;x<b.width-6;x+=4){
let h=hits.findLast(a=>ctx.isPointInPath(a[0],x,y))
if(h?.[1]===j&&[[6,0],[-6,0],[0,6],[0,-6]].every(([dx,dy])=>hits.findLast(a=>ctx.isPointInPath(a[0],x+dx,y+dy))?.[1]===j)){ctx.restore();return [x+b.x,y+b.y]}
}ctx.restore()
},j);check(xy,'no hit '+j);let before=await p.evaluate(()=>S.a);if(t||mobile)await p.touchscreen.tap(...xy);else await p.mouse.click(...xy);if(await p.evaluate(()=>level>=8&&level<=14)){let a=await p.evaluate(()=>S.a);check(a[j]===before[j]+1,"tap "+j+" "+JSON.stringify([await status(p),a,xy,await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.outerHTML.slice(0,100),xy)]))}
};
const dragLab=(p,x,y)=>swipe(p,"#space canvas",x,y)
const topView=async p=>{await click(p,'#angles button:first-child');await p.waitForFunction(()=>S.view===0,null,{timeout:1600})};
const testAll=async p=>{
p.setDefaultTimeout(4000)
let log=[]
for(let n=1;n<=26;n++){
if(n>1)await click(p,'#next')
check((await status(p))[0]===n,'stage '+n)
if(n===1){await at(p,13);check((await status(p))[2]===0,'wrong');out(await p.innerText('#toast'));await at(p,14)}
if(n===2){await click(p,'#answers button:last-child');await at(p,14)}
if(n===3)await at(p,15)
if(n===4){await at(p,14);out(await p.innerText('#toast'));check((await status(p))[2]===3,'delete mode');await click(p,'#remove');await at(p,14)}
if(n===5)await dragLab(p,75,0)
if(n>=6&&n<=8)await click(p,'#answers button:nth-child('+(n-5)+')')
if(n>=9&&n<=15){
await topView(p)
let model=answers[n-9]
for(let j=0;j<36;j++)for(let k=0;k<model[j];k++)await at(p,j)
}
if(n>=16&&n<=20){
if(n===16){await click(p,'#check');out(await status(p))}
for(let a of [[0],[1],[1,2],[0,2],[0,1,2]][n-16]){
let coords=new Set();answers[n-9].forEach((v,j)=>{for(let z=0;z<v;z++)coords.add([a===2?Math.floor(j/6):j%6,a===0?5-Math.floor(j/6):5-z].join(','))})
for(let k of coords)await click(p,'#grid'+a+' [data-cell="'+k+'"]')
}
await click(p,'#check')
}
if(n===21)await dragLab(p,78,0)
if(n===22){for(let k of ['rot','tilt']){if(mobile)await p.locator('#'+k).tap();await p.locator('#'+k).fill('30')};out([await p.innerText('#advice'),await status(p)]);await dragLab(p,47,16)}
if(n===23)await dragLab(p,0,-77)
if(n===24)await dragLab(p,-143,0)
if(n===25){await click(p,'#isoPick');await click(p,'#turnLeft')}
if(n===26){await click(p,'#obPick');await click(p,'#turnRight');await click(p,'#turnRight')}
check((await status(p))[1],'failed '+n)
await click(p,'#undo');await p.waitForFunction(()=>!S.done);check(!(await status(p))[1],'undo '+n)
await click(p,'#redo');check((await status(p))[1],'redo '+n)
log.push(n);if(mobile)out(n)
}
await click(p,'#next');out([log.length,await p.innerText('#title50'),errs])
};
const extraTest=async p=>{
await gotoN(p,9);await at(p,14);await at(p,15);await click(p,'#undo');check((await status(p))[2]===1,'undo9')
let jump=async n=>{await click(p,'#menu');let b=p.locator('#choices button').nth(n-1);if(!await b.isVisible())await b.locator('xpath=ancestor::details/summary').click();await b.click()}
await jump(10);await jump(9);check((await status(p))[2]===1,'9 lost')
await click(p,'#switch');await tapText(p,'빈 바닥에서 시작하기');await topView(p);for(let i of [14,14,14,15,15,16,20,21,26])await at(p,i)
await click(p,'#clear');await tapText(p,'취소');check((await status(p))[2]===9,'cancel')
await click(p,'#clear');await click(p,'#choices button:last-child');await click(p,'#undo')
await click(p,'#switch');check((await status(p))[2]===1,'lesson lost')
await p.reload();check((await status(p))[2]===1,'refresh lesson')
await click(p,'#switch');await tapText(p,'만들던 작품 이어서 하기');await p.reload();check((await status(p))[2]===9,'refresh free')
let dl=p.waitForEvent('download');await click(p,'#again');await (await dl).saveAs(evidence+'art.png')
await click(p,'#switch');await click(p,'#again');await tapText(p,'처음부터 시작');await click(p,'#undo');check((await status(p))[2]===1,'reset failed')
await jump(16);await click(p,'#check');await click(p,'#check');check(await p.evaluate(()=>S.tries===0),'blank check')
for(let i=0;i<3;i++){await click(p,'#grid0 [data-cell="'+i+',0"]');await click(p,'#check');out(await p.innerText('#feedback'));await click(p,'#check');check(await p.evaluate(()=>S.tries)===i+1,'repeated')}
await click(p,'#solution');out(await p.innerText('#heading'));await click(p,'#close');await p.reload();out([await p.locator('#grid0 text').count(),errs])
};
const sizes=async()=>{for(let [w,h] of [[1280,720],[1024,768],[768,1024],[390,844],[320,640]]){let p=await mk(w,h,true);let issues=[];for(let n of [1,2,4,9,11,15,16,20,22,26]){await gotoN(p,n);let info=await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('#scene').scrollHeight-document.querySelector('#scene').clientHeight,document.querySelector('#plans').scrollHeight-document.querySelector('#plans').clientHeight,canvas.clientHeight]);if(info[0]>w||info[1]>2||info[2]>2||info[3]<170)issues.push([n,...info])}out([w,issues]);await p.close()}};;let whole=mobile?await B.newPage({...require("playwright").devices[process.env.DEVICE||"iPhone 13"]}):await mk(1366,768);if(mobile){whole.on("pageerror",e=>errs.push(e.message));await whole.goto(local)}if(!mobile){const pageQA=await mk(390,844,true);out(await (async(p)=>{
 let a=(v,msg)=>{if(!v)throw Error(msg)}
 const nav=async n=>{await p.goto(p.url().split('#')[0]+'#'+n);await p.waitForFunction(n=>level===n-1,n)}
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('cubeLab.lesson1',JSON.stringify({level:8,completed:[0,1,2,7]}));localStorage.setItem('cubeLab.v1',JSON.stringify(Array(36).fill(1)))})
 await p.reload();a(await p.evaluate(()=>completed.length===4),'legacy')
 await p.click('#switch');await p.getByText('만들던 작품 이어서 하기',{exact:true}).click()
 a(await p.evaluate(()=>count()===36),'free')
 await p.getByText('입체 설계',{exact:true}).click()
 a(await p.evaluate(()=>S.v.length===36),'migration')
 await p.click('#u50');a(await p.evaluate(()=>count()===36&&!S.studio),'undo migrate')
 await nav(43)
 await p.locator('.hot [data-cell="0,5"]').tap()
 await nav(44);await nav(43);await p.reload()
 a(await p.evaluate(()=>S.v.length===1),'restore voxel')
 await p.click('#u50');a(await p.evaluate(()=>S.v.length===0),'undo after reload')
 await p.click('#r50');await p.click('#hint50');await p.click('#hint50');await p.click('#hint50')
 a(await p.locator('.hot text').count()>0,'hint');await p.click('#hint50');await p.click('#close')
 await nav(46);await p.fill('#f_name','시험 작품');await p.locator('#f_name').press('Tab');await p.click('#grade50')
 await nav(47);await p.reload();a(await p.evaluate(()=>S.form.name==='시험 작품'),'shared form')
 return '기존 기록·자유 작품·터치·단계 이동·새로고침·4단계 힌트·입력 복원 확인'
})(pageQA));out(await (async p=>p.evaluate(()=>{
 let assert=(v,m)=>{if(!v)throw Error(m)}
 let result=[]
 for(let n=27;n<=40;n++){
 const t=tasks[n],a=zero()
 let heights=(model,h)=>range(6).map(i=>Math.max(...range(6).map(j=>model[h?6*i+j:6*j+i])))
 let rows=heights(t.a,true),cols=heights(t.a,false),ids=cells.filter(j=>t.a[j])
 let caps=ids.map(j=>Math.min(rows[Math.floor(j/6)],cols[j%6]))
 let lo=Infinity,hi=0,ways=0,mins=0
 function search(i,cost){
 if(i===ids.length){
  for(let j of ids){
   let y=Math.floor(j/6),x=j%6
   if(!ids.some(k=>k%6===x&&a[k]===cols[x])||!ids.some(k=>Math.floor(k/6)===y&&a[k]===rows[y]))return
  }
  ways++;if(cost<lo)mins=0
  lo=Math.min(lo,cost);hi=Math.max(hi,cost);if(cost===lo)mins++;return
 }
 for(let h=1;h<=caps[i];h++){a[ids[i]]=h;search(i+1,cost+h)}
 }
 search(0,0);assert(lo===t.lo&&hi===t.hi&&eq(project3(col(t.min)),t.planes)&&eq(project3(col(t.max)),t.planes),'bounds'+n)
 if(n===32)assert(mins>1,'alternate')
 if(n>=36&&n<=39)assert(!eq(t.planes,broken(n)),'bad data')
 result.push({n,lo,hi,ways,mins})
 }
 assert(frontHidden(col(tasks[27].a)).length===2&&eq(layers(col(tasks[28].a)),[8,4,2,0,0,0]),'hidden')
 assert(!solve3(broken(40))&&solve3(tasks[40].planes),'impossible')
 assert(tasks[34].lo*500<=10000&&tasks[35].lo*500<=12000,'cost')
 assert(cells.filter(i=>{let a=tasks[29].a.slice();a[i]++;return eq(project3(col(a)),tasks[29].planes)}).length===2,'add')
 for(let [i,v] of exemplars.entries()){
 assert(productPass(i+41,v)&&!productPass(i+41,v.slice(1)),'shape')
 if(i>=1)assert(!productPass(i+41,[...v,i===1?43:7]),'cavity')
 }
 assert(!exemplars[3].includes(1)&&exemplars[3].includes(73),'desk')
 assert(eq(project3([6,72]),[[24,30],[18,30],[18,31]]),'axes')
 assert(eq(turned(tasks[35].a,4),tasks[35].a),'rotation')
 return result
}))(pageQA));let overflows=await (async p=>{
let issues=[]
for(let [width,height] of [[1366,768],[1024,768],[768,1024],[390,844],[320,640]]){
 await p.setViewportSize({width,height})
 for(let n of [1,4,11,22,26,27,28,29,30,32,35,39,40,41,43,45,46,47,48,49,50]){
  await p.goto(p.url().split('#')[0]+'#'+n)
  await p.waitForFunction(n=>level===n-1,n)
  let test=await p.evaluate(()=>[document.documentElement.scrollWidth,Array.from(document.querySelectorAll('button')).filter(b=>b.offsetWidth&&b.getBoundingClientRect().right>innerWidth+2).length,document.querySelector('#model50').clientHeight])
  if(test[0]>width+1||test[1])issues.push([width,n,...test])
 }
}
return issues
})(pageQA);check(!overflows.length,JSON.stringify(overflows));async function testTouch(p){
 p.setDefaultTimeout(3500)
 const step=async n=>{await p.goto(p.url().split('#')[0]+'#'+n);await p.waitForFunction(n=>level+1===n,n)}
 const tap=async k=>{
  await p.locator('#model50').scrollIntoViewIfNeeded()
  let [x,y,a]=await p.evaluate(k=>{
   let b=C.getBoundingClientRect(),o=[...surfaces].reverse().find(o=>o.j%36===k)
   return [b.left+o.center[0],b.top+o.center[1],heightsOf(S.v)]
  },k)
  await p.touchscreen.tap(x,y)
  a[k]++
  let b=await p.evaluate(()=>heightsOf(S.v))
  if(JSON.stringify(a)!==JSON.stringify(b))throw Error('tap '+k+' changed '+b.map((h,i)=>h!==a[i]?i:null).filter(i=>i!==null))
 }
 const top=()=>p.locator('#cam50 button').first().tap(),grade=()=>p.locator('#grade50').tap()
 await step(29);await tap(8);await grade();await p.waitForFunction(()=>finished())
 await step(30);await top()
 for(let k of [0,5,30,35,21]){await tap(k);await p.locator('#u50').tap()}
 for(let key of ['min','max']){
  let a=await p.evaluate(key=>tasks[30][key],key)
  for(let k=0;k<36;k++)for(let i=0;i<a[k];i++)await tap(k)
  await grade()
 }
 await p.waitForFunction(()=>finished())
 await step(41);await top();await tap(14);await tap(14)
 await p.close()
}
const iphone=await B.newPage({...require('playwright').devices['iPhone 13']});await iphone.goto(local+'#29');await testTouch(iphone);}await testAll(whole);if(!mobile)await extraTest(await mk());{const ok=(v,s)=>{if(!v)throw Error(s)},read=p=>p.evaluate(()=>[stage(),finished(),S.v.length,S.msg]),click=(p,s)=>tapControl(p.locator(s)),btn=(p,t)=>tapControl(p.getByRole('button',{name:t,exact:true}).filter({visible:true}).first()),grade=p=>click(p,'#grade50'),step=async(p,n)=>{await p.goto(p.url().split('#')[0]+'#'+n);await p.waitForFunction(n=>level+1===n,n)},move=(p,dx)=>swipe(p,"#model50",dx,0),cell=async(p,k,side=false,touch=false)=>{
await prepare(p,"#model50");let xy=await p.evaluate(([k,side])=>{redraw();let b=C.getBoundingClientRect(),o=surfaces.findLast(a=>a.j%36===k%36&&(side===false||a.side===side&&a.j===k));if(!o)return null;return [o.center[0]+b.x,o.center[1]+b.y]},[k,side]);ok(xy,'cell '+k);if(touch||mobile)await p.touchscreen.tap(...xy);else await p.mouse.click(...xy)
},heightBuild=async(p,model)=>{
await click(p,'#cam50 button:first-child')
let cur=await p.evaluate(()=>heightsOf(S.v))
for(let sign of [-1,1]){let ids=cur.flatMap((v,j)=>Array(Math.max(0,(model[j]-v)*sign)).fill(j))
if(ids.length){await btn(p,sign===1?'＋ 쌓기':'− 지우기');for(let j of ids)await cell(p,j)}}
},test27=async(p,output)=>{
for(let n=27;n<=40;n++){
 if(mobile)out(n);if(n>27)await click(p,'#next50')
 ok((await read(p))[0]===n,'next '+n)
 if(n<29){
 await move(p,90);ok(await p.evaluate(()=>!S.rotated),'lock')
 await btn(p,n===27?'1개':'12개');await grade(p)
 if(n===27)await move(p,120);else await checkLayers(p,btn)
 await btn(p,n===27?'2개':'14개')
 }else if(n<=35){
 let t=await p.evaluate(n=>tasks[n],n)
 if(n===29){await btn(p,'위');await cell(p,8)}
 if(n===30){await heightBuild(p,t.min);await grade(p);await heightBuild(p,t.min);await grade(p);ok(!(await read(p))[1],'identical');await heightBuild(p,t.max)}
 if(n===34){await heightBuild(p,t.max);await cell(p,0);await grade(p);ok(!(await read(p))[1],'budget');await click(p,'#u50');await heightBuild(p,t.min)}
 if([31,32,33,35].includes(n))await heightBuild(p,n===33?t.max:t.min)
 }else{
 if(n===40){await btn(p,'만들 수 있어요');ok(await p.evaluate(()=>!S.step),'impossible');await btn(p,'만들 수 없어요')}
 let diff=await p.evaluate(()=>diff3(S.ink,expected()))
 for(let i=0;i<3;i++)for(let k of diff[i])await click(p,'[data-axis="'+i+'"] rect[data-cell="'+k%6+','+Math.floor(k/6)+'"]')
 if(n===40){await grade(p);await btn(p,'만들 수 있어요');await heightBuild(p,await p.evaluate(()=>tasks[40].min))}
 }
 if([28,30,35,39].includes(n)&&output)await p.screenshot({path:output+n+'.png',fullPage:true})
 await grade(p);let a=await read(p);ok(a[1],JSON.stringify(a));await click(p,'#u50');ok(!(await read(p))[1],'undo '+n);await click(p,'#r50');ok((await read(p))[1],'redo '+n)
}
};const layerFill=async(p,v)=>{
 for(let z=0;z<6;z++){
  let ids=v.filter(j=>Math.floor(j/36)===z)
  if(!ids.length)continue
  await p.selectOption('#layer50',String(z+1))
  for(let j of ids)await click(p,'.pair .hot [data-cell="'+j%6+','+(5-Math.floor(j/6)%6)+'"]')
 }
 await p.selectOption('#layer50','0')
},test41=async(p,output)=>{
for(let n=41;n<=45;n++){
 if(mobile)out(n);if(n>41)await click(p,'#next50')
 let v=await p.evaluate(n=>exemplars[n-41],n)
 await layerFill(p,v)
 if(n===44){
 await p.selectOption('#layer50','2');await btn(p,'한 층만');await btn(p,'투명');ok(await p.evaluate(()=>S.layer===2&&S.cut&&S.glass),'layers')
 await p.selectOption('#layer50','0');await btn(p,'투명')
 }
 await grade(p);ok((await read(p))[1],'product '+n);await click(p,'#u50');ok(!(await read(p))[1],'product undo');await click(p,'#r50')
 if(output)await p.screenshot({path:output+n+'.png',fullPage:true})
}
};const test46=async(p,output)=>{
 const fill=async(k,t)=>{if(mobile)await p.locator('#f_'+k).tap();await p.fill('#f_'+k,t);await p.locator('#f_'+k).press('Tab')}
 await fill('name','두 칸 미니 정리함');await grade(p);await click(p,'#next50')
 await fill('money','400');await grade(p);ok(!(await read(p))[1],'money')
 await fill('money','20000');await grade(p);await click(p,'#next50')
 await btn(p,'위');await cell(p,7);await btn(p,'입체');await cell(p,7,1)
 ok(await p.evaluate(()=>S.v.includes(8)),'side face')
 await cell(p,7,36);ok(await p.evaluate(()=>S.v.includes(43)),'top face')
 await btn(p,'− 지우기');await cell(p,7,-6);ok(await p.evaluate(()=>S.v.includes(43)&&!S.v.includes(7)),'single')
 await click(p,'#u50');await click(p,'#r50');await click(p,'#u50');await btn(p,'＋ 쌓기')
 await btn(p,'등각');await btn(p,'사투상');await btn(p,'위')
 let bin=Array.from({length:216},(_,j)=>j).filter(j=>{let x=j%6,y=Math.floor(j/6)%6,z=Math.floor(j/36);return x>=1&&x<=5&&y>=1&&y<=3&&(z===0||z===1&&(x===1||x===5||y===1||y===3))})
 await layerFill(p,bin.filter(j=>![7,8,43].includes(j)));await grade(p);ok((await read(p))[1],'first')
 await click(p,'#next50');await p.reload();ok(await p.evaluate(()=>S.first.length===27),'restore')
 await layerFill(p,[51]);await btn(p,'입체')
 for(let i=0;i<5;i++)await p.selectOption('#f_test'+i,i===2?'아니요':'예')
 await fill('reason','가운데에 칸막이를 더해 지우개와 클립을 구분했어요.')
 if(output)await p.screenshot({path:output+'49.png',fullPage:true})
 await grade(p);ok((await read(p))[1],'improve');await click(p,'#next50')
 await fill('reflection','칸막이 하나로 물건을 섞이지 않게 정리할 수 있었어요.')
 await grade(p);ok((await read(p))[1],'end')
 if(output){
 await p.screenshot({path:output+'50.png',fullPage:true})
 for(let [name,ext] of [['PNG 저장','png'],['PDF 저장','pdf'],['작품 파일 저장','json']]){
 let dl=p.waitForEvent('download');await btn(p,name);await (await dl).saveAs(output+'sample.'+ext)
 }
 await p.setInputFiles('#load50',output+'sample.json');await btn(p,'작품 불러오기')
 ok(await p.evaluate(()=>S.first.length===27&&S.v.length===28&&S.form.name==='두 칸 미니 정리함'),'file')
 await grade(p)
 }
 await click(p,'#next50');ok((await p.innerText('#heading')).includes('학습 성과'),'results')
};try{await test27(whole,evidence);await click(whole,"#next50");await test41(whole,evidence);await click(whole,"#next50");await test46(whole,evidence);out(await whole.innerText("#heading"))}finally{out([await read(whole),errs.slice(-2)]);await B.close();check(!errs.length,JSON.stringify(errs))}}})().catch(e=>{console.error(e);process.exit(1)})