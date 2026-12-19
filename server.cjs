const http=require("http"),fs=require("fs"),path=require("path")
const config=path.join(__dirname,'.env.music')
const track=fs.existsSync(config)?fs.readFileSync(config,'utf8').trim():path.join(__dirname,'navidad.mp3')
function streamMusic(req,res){
 if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end()
 if(req.headers['sec-fetch-site']==='cross-site')return res.writeHead(403).end()
 fs.stat(track,(err,stat)=>{
  if(err||!stat.isFile()||!stat.size)return res.writeHead(404).end()
  const size=stat.size,range=req.headers.range
  const match=range&&/^bytes=(\d*)-(\d*)$/.exec(range)
  const start=match?(match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))):0
  const end=match&&match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1
  if((range&&!match)||start>end)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
  res.setHeader('Content-Type','audio/mpeg')
  res.setHeader('Accept-Ranges','bytes')
  res.setHeader('Content-Length',end-start+1)
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  if(range){res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)}
  if(req.method==='HEAD')return res.end()
  const stream=fs.createReadStream(track,{start,end})
  res.on('close',()=>stream.destroy())
  stream.on('error',()=>res.destroy()).pipe(res)
 })
}
const server=http.createServer((req,res)=>{
let p=req.url.split('?')[0].slice(1)||'index.html'
if(p==='navidad.mp3')return streamMusic(req,res)
res.setHeader('Cache-Control','no-cache');if(p==='version')return res.end(['world.js','index.html'].map(f=>fs.statSync(path.join(__dirname,f)).mtimeMs).join('-'));if(!/^(textures\/)?[\w.-]+$/.test(p)||p.startsWith('.'))return res.writeHead(404).end()
fs.readFile(path.join(__dirname,p),(e,data)=>{
if(e)return res.writeHead(404).end()
res.setHeader('Content-Type',({'html':'text/html; charset=utf-8','js':'text/javascript','jpg':'image/jpeg','gltf':'model/gltf+json'})[p.split('.').pop()]||'application/octet-stream')
res.end(data)})})
server.listen(8299,'127.0.0.1',()=>console.log('http://127.0.0.1:8299'))

