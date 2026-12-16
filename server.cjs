const http=require("http"),fs=require("fs"),path=require("path")
const server=http.createServer((req,res)=>{
let p=req.url.split('?')[0].slice(1)||'index.html'
res.setHeader('Cache-Control','no-cache');if(p==='version')return res.end(['world.js','index.html'].map(f=>fs.statSync(path.join(__dirname,f)).mtimeMs).join('-'));if(!/^(textures\/)?[\w.-]+$/.test(p)||p.startsWith('.'))return res.writeHead(404).end()
fs.readFile(path.join(__dirname,p),(e,data)=>{
if(e)return res.writeHead(404).end()
res.setHeader('Content-Type',({'html':'text/html; charset=utf-8','js':'text/javascript','jpg':'image/jpeg','gltf':'model/gltf+json'})[p.split('.').pop()]||'application/octet-stream')
res.end(data)})})
server.listen(8299,'127.0.0.1',()=>console.log('http://127.0.0.1:8299'))

