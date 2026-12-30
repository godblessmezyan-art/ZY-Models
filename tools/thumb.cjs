const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http')
const root=path.resolve('release/models')
const server=http.createServer((req,res)=>{
 const file=path.join(root,path.basename(req.url==='/'?'index.html':req.url))
 if(!fs.existsSync(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary','.webp':'image/webp'})[path.extname(file)]||'text/plain')
 fs.createReadStream(file).pipe(res)
})
server.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER_PATH,args:['--enable-unsafe-swiftshader']})
 try {
 const p=await b.newPage()
 p.on('pageerror',console.error)
 await p.goto('http://127.0.0.1:'+server.address().port)
 const file=path.join(root,'catalog.json'),data=JSON.parse(fs.readFileSync(file))
 let errors=0
 for(const [i,m] of data.entries()){
 try{
 const {count,dimensions,image}=await p.evaluate(m=>window.inspectModel(m,true),m)
 if(!count||dimensions.some(x=>!Number.isFinite(x))||image.length<800)throw Error('empty')
 Object.assign(m,{count,dimensions,thumbnail:i+'.webp'})
 fs.writeFileSync(path.join(root,m.thumbnail),Buffer.from(image.split(',')[1],'base64'))
 console.log(i,m.name,count,dimensions)
 }catch(e){errors++;console.error('FAILED',i,m.file,e)}
 }
 if(errors)throw Error(errors+' errors')
 fs.writeFileSync(file,JSON.stringify(data))
 }finally{await b.close();server.close()}
})
