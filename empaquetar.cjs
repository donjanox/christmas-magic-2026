const fs=require('fs'),d='./',read=n=>fs.readFileSync(d+n,'utf8'),url=(mime,data)=>'data:'+mime+';base64,'+Buffer.from(data).toString('base64')
let imports={}
for(let [n,key] of [['three.core.min.js','core3d'],['three.module.min.js','three'],['BufferGeometryUtils.js','geometry'],['GLTFLoader.js','gltf']])
imports[key]=url('text/javascript',read(n).replaceAll('./three.core.min.js','core3d').replaceAll('./BufferGeometryUtils.js','geometry'))
let assets={}
for(let n of fs.readdirSync(d,{recursive:true}).map(x=>x.replaceAll('\\','/')).filter(x=>/\.(bin|jpg|gltf)$/.test(x)))
assets[n]=url(n.endsWith('jpg')?'image/jpeg':'application/octet-stream',fs.readFileSync(d+n))
let source=read('world.js').replace('./GLTFLoader.js','gltf').replace('./BufferGeometryUtils.js','geometry').replace('tick();setInterval',()=> 'const assets='+JSON.stringify(assets)+';T.DefaultLoadingManager.setURLModifier(u=>assets[u]||assets[u.slice(2)]||u);tick();setInterval')
if(fs.existsSync('.env.music')){
 const track=require('url').pathToFileURL(read('.env.music').trim()).href
 source=source.replace("'./navidad.mp3'",()=>JSON.stringify(track))
}
source=source.replace("'./detalle.js'",()=>JSON.stringify(url('text/javascript',read('detalle.js'))))
if(fs.existsSync('alcen.mp3'))source=source.replace("'alcen.mp3'",()=>JSON.stringify(url('audio/mpeg',fs.readFileSync('alcen.mp3'))))
let html=read('index.html').split('<script type="importmap">')[0]+'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">'+source+'</script></html>'
fs.writeFileSync('Christmas-Magic-2026.html',html)


const p='Christmas-Magic-2026.html'
fs.appendFileSync(p,'\n<!--\n'+read('THREE-LICENSE.txt')+'\n'+read('GreatVibes-OFL.txt')+'\nPoly Haven CC0: brown_leather, velour_velvet, wool_boucle, oak_wood_planks, fir_sapling, snow_02, cobblestone_05, weathered_peeling_timber, rough_plaster_brick_02\n-->')




