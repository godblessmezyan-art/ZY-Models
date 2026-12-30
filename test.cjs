const {chromium}=require('playwright'),assert=require('assert')
;(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
for(let width of [1280,390]){
let p=await b.newPage({viewport:{width,height:844},hasTouch:width===390,isMobile:width===390})
p.on('pageerror',console.error)
await p.goto('http://127.0.0.1:8050');await p.waitForSelector('.card')
assert.equal(await p.locator('.card').count(),24)
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await p.screenshot({path:'/tmp/'+width+'.png'})
await p.getByText(width===390?'苍穹旅人':'生存战争',{exact:true}).first().click()
await p.fill('input',width===390?'霜冠修道院':'骨龙')
assert.equal(await p.locator('.card').count(),1)
await p.click('.card');await p.waitForSelector('canvas:visible')
let c=p.locator('canvas'),box=await c.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2
let hash=()=>c.evaluate(e=>e.toDataURL())
let initial=await hash(),prev=initial
async function check(){await p.waitForTimeout(250);let next=await hash();assert(next!==prev);prev=next}
if(width===390){
 let session=await p.context().newCDPSession(p)
 for(let n of [1,2]){
 let send=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points})
 let pts=i=>Array.from({length:n},(_,id)=>({x:x+id*55+i*(1+id),y:y+i,id}))
 await send('touchStart',pts(0));for(let i of [10,25,44])await send('touchMove',pts(i));await send('touchEnd',[]);await check()
 }
}else{
 for(let button of ['left','right']){await p.mouse.move(x,y);await p.mouse.down({button});await p.mouse.move(x+90,y+40,{steps:3});await p.mouse.up({button});await check()}
 await p.mouse.wheel(0,200);await check()
}
await p.click('#reset');await check();console.log(width,'reset match',prev===initial)
await p.click('#light');await check();await p.click('#closeBtn');await p.close()
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
