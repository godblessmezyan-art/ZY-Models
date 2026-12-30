const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']}),p=await b.newPage()
p.on('pageerror',console.log);await p.goto('http://localhost:8050')
let data=require('./dist/catalog.json')
for(let [i,m] of data.entries()){
 let {count,dimensions,image}=await p.evaluate(m=>inspectModel(m,true),m)
 console.log(i,count,dimensions);Object.assign(m,{count,dimensions,thumbnail:i+'.webp'})
 fs.writeFileSync('dist/'+m.thumbnail,Buffer.from(image.split(',')[1],'base64'))
}
fs.writeFileSync('dist/catalog.json',JSON.stringify(data,null,2));await b.close()})().catch(e=>{console.error(e);process.exit(1)})
