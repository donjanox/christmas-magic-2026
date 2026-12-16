const $=s=>document.querySelector(s),canvas=$('canvas'),[music,settings,full]=document.querySelectorAll('nav button')
settings.onclick=()=>$('aside').hidden=!$('aside').hidden
canvas.onclick=()=>$('aside').hidden=true
full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
let ac,beat=0
const tune=[7,9,7,4,7,9,7,4,14,14,11,null,12,12,7,null,9,9,12,11,9,7,9,7,4,null,2,2,5,2,0,null]
function note(n,d,v,delay=0){
let o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+delay
o.frequency.value=261.626*2**(n/12);o.connect(g).connect(ac.destination)
g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.06);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.start(s);o.stop(s+d)}
function play(){if(ac?.state!='running')return
let i=beat++%32,n=tune[i];if(n!=null){note(n+12,3,.07);note(n+31,1,.009)}
if(i%4==0){let root=[0,0,-5,0,5,0,-5,0][i/4];[0,7,16].forEach((a,j)=>note(root+a-12,5,.055,j*.16))}}
setInterval(play,680)
music.onclick=async()=>{ac??=new AudioContext();let on=music.ariaPressed!='true';await (on?ac.resume():ac.suspend());music.ariaPressed=String(on);if(on)play()}
let target=Date.UTC(2026,11,25)
const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Santiago',dateStyle:'short',timeStyle:'medium'})
for(let i=0;i<2;i++)target+=Date.UTC(2026,11,25)-Date.parse(fmt.format(target).replace(' ','T')+'Z')
$('section').innerHTML=['Días','Horas','Minutos','Segundos'].map(a=>'<div><b></b><label>'+a+'</label></div>').join('')
let demo=location.hash=="#prueba"?Date.now()+5000:0,last,celebrate=0
test.onclick=()=>{demo=demo?0:Date.now()+5000;$('aside').hidden=true;last=undefined;celebrate=0}
function tick(){
let now=Date.now()
if(demo&&now>demo+20000){demo=0;celebrate=0;last=undefined}
test.textContent=demo?'Salir de la prueba':'Probar medianoche'
let s=Math.max(0,Math.ceil(((demo||target)-now)/1000))
if(s===last)return
if(!s&&(last>0||now-(demo||target)<20000)){celebrate=performance.now();if(ac?.state=='running')[12,16,19,24,28,31,36].forEach((a,i)=>note(a,5,.12,i*.22))}
last=s;$('section').hidden=!s;$('h2').hidden=!!s
document.querySelectorAll('b').forEach((b,i)=>b.textContent=String(Math.floor(s/[86400,3600,60,1][i])%[10000,24,60,60][i]).padStart(2,'0'))}
import * as T from 'three'
import {GLTFLoader} from './GLTFLoader.js'
import {mergeGeometries} from './BufferGeometryUtils.js'
tick();setInterval(tick,100)
const {sin,cos,PI,abs,pow}=Math,V=(...p)=>new T.Vector3(...p),scene=new T.Scene(),camera=new T.PerspectiveCamera(53,16/9,.15,240)
let seed=136,R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
function resize(){renderer.setSize(Math.round(q.value*innerWidth/innerHeight*9/16),q.value*9/16,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
onresize=q.onchange=resize;resize()
const decoded=new Map()
function textureFile(path){
if(!decoded.has(path)){
let resource
const ready=new Promise((ok,fail)=>{resource=loader.load(path,ok,undefined,fail)})
decoded.set(path,{resource,ready})}
return decoded.get(path).resource.clone()}
const clock={value:0},loader=new T.TextureLoader()
function surface(color,name,scale=1){
let m=new T.MeshStandardMaterial({color,roughness:.78})
if(name)for(let [key,suffix] of [['map','Diffuse'],['normalMap','nor_gl']]){
let a=textureFile(name+suffix+'.jpg');a.wrapS=a.wrapT=T.RepeatWrapping;a.repeat.setScalar(scale);a.anisotropy=4;if(key=='map')a.colorSpace=T.SRGBColorSpace;m[key]=a}
return m}
const unlit=color=>new T.MeshBasicMaterial({color}),wood=surface(0x764334,'weathered_peeling_timber',.42),stone=surface(0xede0db,'rough_plaster_brick_02',.23),snow=surface(0xffffff,'snow_02',.3),gold=surface(0xffac36),dark=surface(0x243247),red=surface(0xbf1227),leaf=surface(0x104d43),lit=unlit(0xffd177),hot=unlit(0xfff6bd),blue=surface(0x354984)
const houseColors=[0xffe0ae,0xcadadf,0xeb9585,0xa6d7c5].map(k=>{let m=stone.clone();m.color.set(k);return m})
function mesh(g,m,parent=scene,x=0,y=0,z=0){let a=new T.Mesh(g,m);a.position.set(x,y,z);parent.add(a);return a}
function group(p=scene,x=0,y=0,z=0){let a=new T.Group;p.add(a);a.position.set(x,y,z);return a}
const village=group()
function slab(p,xy,d,m,z=0,r=.045){
let shape=new T.Shape(xy.map(([x,y])=>new T.Vector2(x,y)))
return mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelSize:r,bevelThickness:r,bevelSegments:3}),m,p,0,0,z-d)}
function beam(p,x,y,X,Y,w,d,m,z){
let a=Math.atan2(Y-y,X-x),u=w*sin(a)/2,v=w*cos(a)/2
return slab(p,[[x-u,y+v],[X-u,Y+v],[X+u,Y-v],[x+u,y-v]],d,m,z,.016)}
function rope(p,arr,w,m,N=18){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arr),N,w,6),m,p)}
function turned(p,x,y,z,arr,m,n=28){return mesh(new T.LatheGeometry(arr.map(v=>new T.Vector2(...v)),n),m,p,x,y,z)}
let bulbs=[],mist=[]
function bulb(p,x,y,z,size=.15,tint=0xffb23d){bulbs.push([p,V(x,y,z),size,tint])}
const brass=surface(0xe5a343),slate=surface(0x253655),wine=surface(0x781629),teal=surface(0x115363)
brass.metalness=.48;brass.roughness=.29
const emitters=[],pendants=[]
function wheel(p,x,y,z,r,t,m){let a=mesh(new T.TorusGeometry(r,t,8,42),m,p,x,y,z);return a}
function label(p,x,y,z,title,clockFace=false){
const cv=document.createElement('canvas');cv.width=768;cv.height=clockFace?768:192;const ctx=cv.getContext('2d')
ctx.translate(384,cv.height/2);ctx.textAlign='center';ctx.textBaseline='middle'
if(clockFace){
ctx.fillStyle='#ffdfa0';ctx.beginPath();ctx.arc(0,0,380,0,PI*2);ctx.fill()
ctx.fillStyle='#38222a';ctx.font='bold 64px Georgia'
for(let j=0;j<60;j++){ctx.rotate(PI/30);ctx.fillRect(-4,-357,8,j%5?16:37);if(j%5===4)ctx.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][(j-4)/5],0,-270)}
}else{
ctx.fillStyle='#142c37';ctx.fillRect(-384,-96,768,192);ctx.strokeStyle='#ffbe62';ctx.lineWidth=8;ctx.strokeRect(-375,-86,750,172)
ctx.fillStyle='#ffe3a9';ctx.font='bold 76px Georgia';ctx.fillText(title,0,4,694)}
let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
let a=mesh(new T.PlaneGeometry(clockFace?2.88:3.28,clockFace?2.88:.82),new T.MeshBasicMaterial({map,alphaTest:.5}),p,x,y,z);return a}
function spire(p,x,y,z,r,h){
turned(p,x,y,z,[[0,0],[r,0],[r,.23],[r*.82,.4],[r*.66,h*.28],[r*.61,h*.36],[r*.7,h*.52],[r*.57,h*.68],[r*.19,h*.83],[.05,h],[0,h+.22]],teal,40)
for(let [v,w] of [[.08,1],[.37,.64],[.55,.706],[.83,.22]])turned(p,x,y+h*v,z,[[r*w,.01],[r*w+.044,.09],[r*w,.16]],brass)
for(let j=0;j<12;j++){let a=j*PI/6;rope(p,[[r,.2],[r*.68,h*.29],[r*.69,h*.52],[r*.58,h*.67],[r*.19,h*.83],[.05,h]].map(([w,v])=>V(x+cos(a)*w,y+v,z+sin(a)*w)),.029,brass)}
bulb(p,x,y+h,z,1.3)}
function facade(p,k,h,peak){
let type=k%5,trim=[wine,teal,wood,slate,leaf][type]
if(type===1||type===3){
let x=type===1?2.7:-2.7,r=type===1?1.66:1.42
turned(p,x,0,.04,[[0,3],[r,3],[r+.16,3.1],[r+.16,3.32],[r,3.54],[r,h+.65],[r+.25,h+.81],[r+.25,h+1],[0,h+1]],type===1?stone:trim,32)
for(let i=-1;i<=1;i++){let a=i*.92,w=group(p,x+r*sin(a),0,.04+r*cos(a));w.rotation.y=a;windowPane(w,0,4.15,0,.95,1.96)}
for(let j=0;j<18;j++){let a=j*PI/9;bulb(p,x+cos(a)*(r+.24),h+.64,sin(a)*(r+.24),.54)}
for(let s of [-1,1])rope(p,[V(x+s*r*.96,3.25,.45),V(x+s*r*1.01,h+.6,.42)],.082,brass)
spire(p,x,h+.94,.04,r+.43,type===1?5.32:3.1)
}else if(type===2){
for(let side of [-1,1]){
let x=side*2.51
slab(p,[[x-1.4,h-.15],[x+1.4,h-.15],[x,h+2.13]],3,trim,.67)
for(let j of [-1,1])beam(p,x,h+2.31,x+j*1.66,h-.11,.22,3.18,snow,.91)
windowPane(p,x,h+.08,.7,1.05,1.33)}
}else if(type===4){
for(let i=0;i<4;i++)for(let s of [-1,1]){
let u=3.89-i*.92,v=h+i*.85
beam(p,s*u,v,s*u,v+.9,.24,1.11,stone,.64)
beam(p,s*u,v+.87,s*(u-1),v+.87,.21,1.19,snow,.72)
slab(p,[[s*u,v],[s*u,v+.86],[s*(u-1.14),v+.86],[s*(u-1.14),v]],.66,stone,.37)
}}
}
function belfry(){
let p=group(village,-6.3,0,-35.5)
slab(p,[[-2.32,0],[2.32,0],[2.32,14],[-2.32,14]],4.45,stone,.1)
for(let s of [-1,1])beam(p,2.08*s,0,2.08*s,14,.26,.33,teal,.33)
for(let y of [3.4,9.54,13.65])beam(p,-2.66,y,2.66,y,.31,5,snow,.68)
for(let s of [-1,1])windowPane(p,s*.87,5,.15,1.05,3.3)
label(p,0,11.6,.55,'',true);wheel(p,0,11.6,.59,1.47,.13,brass)
let hands=group(scene,-6.3,11.6,-34.78)
for(let i=0;i<2;i++){let o=group(hands);beam(o,0,-.21,0,1.11-i*.35,.089+i*.055,.053,dark,0);pendants.push(o)}
spire(p,0,13.87,-2,3.28,7.32)
}

function windowPane(p,x,y,z,w,h){
emitters.push([p,V(x,y+h*.53,z+.65),w*h]);function arch(r,b){if(w>1.7)return [[x-r,y-b],[x+r,y-b],[x+r,y+h+b],[x-r,y+h+b]];let a=[[x-r,y-b],[x+r,y-b]];for(let i=0;i<=12;i++)a.push([x+r*cos(i*PI/12),y+h-w*.46+r*sin(i*PI/12)]);return a}
slab(p,arch(w*.59,.08),.16,wood,z+.12)
slab(p,arch(w*.47,0),.06,R()<.32?hot:lit,z+.19,.012)
beam(p,x,y,x,y+h,.058,.07,wood,z+.26)
beam(p,x-w*.5,y+h*.54,x+w*.5,y+h*.54,.06,.06,wood,z+.26)
beam(p,x-w*.68,y-.12,x+w*.68,y-.12,.14,.32,snow,z+.34)
bulb(p,x,y+h*.5,z+.39,w*2.48);if(w>1.7)for(let i of [-1,1])beam(p,x+i*w*.29,y,x+i*w*.29,y+h,.044,.084,wood,z+.28)}
const glass=new T.MeshPhysicalMaterial({color:0xb1e6ff,transparent:true,opacity:.116,depthWrite:false,roughness:.09,metalness:.34,side:T.DoubleSide})
const panel=surface(0x1c5647),berry=surface(0x981b2b),pastry=surface(0xe99144),ivory=surface(0xffecbc),cocoa=surface(0x4c1e11),parquet=surface(0xdfac82,'oak_wood_planks',.24)
let shopLights=[],trains=[]
function swag(p,x,y,z,w,drop){
let cord=[]
for(let i=0;i<=28;i++){
let a=i/28,u=x+w*(a-.5),v=y-drop*sin(PI*a)
cord.push(V(u,v,z))
if(i%2==0){bulb(p,u,v-.04,z+.103,.42,i%6?0xffc144:0xff2336)
turned(p,u,v-.127,z+.074,[[0,-.079],[.06,-.05],[.073,.01],[.05,.062],[0,.08]],i%4?gold:berry,9)}
if(i%7===0)for(let s of [-1,1])slab(p,[[u,v],[u+s*.18,v+.108],[u+s*.213,v-.118]],.058,red,z+.147,.021)}
rope(p,cord,.095,leaf,35)}
function parcel(p,x,y,z,w,m){
let r=w*.5
slab(p,[[x-r,y],[x+r,y],[x+r,y+w*.82],[x-r,y+w*.82]],w,m,z+r,.014)
beam(p,x,y,x,y+.84*w,.054,w+.03,gold,z+r+.016)
beam(p,x-r,y+w*.63,x+r,y+w*.63,.044,w+.03,gold,z+r+.019)
for(let s of [-1,1])rope(p,[V(x,y+.84*w,z),V(x+s*.16*w,y+w,z),V(x+s*.29*w,y+.86*w,z),V(x,y+.84*w,z)],.016,gold,8)}
function cake(p,x,y,z,r){
turned(p,x,y,z,[[0,0],[1.18*r,0],[1.2*r,.041],[0,.05]],ivory,18)
turned(p,x,y,z,[[r,.05],[r,.16],[r*.96,.205],[0,.208]],pastry,18)
turned(p,x,y,z,[[r,.14],[r*1.035,.21],[r*.84,.248],[0,.249]],cocoa,20)
for(let i=0;i<5;i++)turned(p,x+.69*r*sin(i*1.257),y+.244,z+.69*r*cos(i*1.257),[[.042,0],[.044,.038],[.022,.066],[0,.089]],i%2?berry:ivory,9)}
function room(p,k,hero){
let toy=hero?p.position.x>0:k%2===1,paint=toy?panel:berry
function wall(x,y,w,h,d,z,m){slab(p,[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]],d,m,z,.016)}
wall(0,.26,8.2,.19,8,0,parquet);wall(0,.45,8.2,2.94,.24,-7.65,paint)
wall(0,3.28,8.2,.15,8,0,wood);wall(0,2.78,8.2,.54,.22,.06,paint)
for(let s of [-1,1]){
wall(4*s,.45,.22,2.9,8,0,paint);wall(2.6*s,.45,2.78,.36,.3,.08,paint)
wall(1.18*s,.45,.28,2.58,.42,.09,wood)
for(let i of [1.38,2.56,3.76])beam(p,s*i,.81,s*i,2.83,.092,.18,wood,.14)
for(let y of [.81,2.34,2.79])beam(p,1.29*s,y,3.85*s,y,.084,.22,wood,.18)
mesh(new T.PlaneGeometry(2.49,1.97),glass,p,s*2.58,1.8,.038)
beam(p,1.34*s,.78,3.85*s,.78,.11,.42,snow,.31)
emitters.push([p,V(2.6*s,1.74,.14),3.3])
wall(2.6*s,.47,2.4,.45,.89,-.27,wood)
for(let i=-1;i<=1;i++){
let X=2.6*s+.76*i
if(toy)parcel(p,X,.94,-.71,.48+i*.1,[gold,red,teal][i+1])
else cake(p,X,.94,-.71,.278)}
for(let y of [1.15,2.05,2.89])beam(p,1.5*s,y,3.9*s,y,.11,.65,wood,-6.9)
for(let j=0;j<2;j++)for(let i=0;i<4;i++){
let X=(1.84+i*.562)*s;if(toy){parcel(p,X,1.23+j*.9,-7.23,.435,[berry,teal,blue,gold][(i+j)%4]);continue}
turned(p,X,1.22+j*.9,-7.22,[[.157,0],[.16,.35],[.089,.395],[.07,.53],[0,.54]],i%2?brass:ivory,12)}
}
label(p,0,3.033,.21,hero?(toy?'JUGUETERÍA':'CHOCOLATERÍA'):['CAFÉ','FLORES','REGALOS','TALLER','POSADA'][k%5]).scale.setScalar(.59)
for(let j=0;j<3;j++)wall(0,j*.15,2.1,.14,1.2-j*.35,1.2-j*.35,parquet)
for(let s of [-1,1]){
let d=group(p,s*1.04,.46,0);d.rotation.y=-s*1.51
beam(d,0,1.1,-s*.97,1.1,2.2,.089,paint,.041)
for(let y of [.53,1.54])for(let x of [.12,.84])beam(d,-s*x,y-.4,-s*x,y+.4,.04,.035,brass,.09)
for(let y of [.13,.93,1.14,1.94])beam(d,-s*.12,y,-s*.84,y,.04,.035,brass,.09)}
if(!hero){
for(let s of [-1,1]){wall(2.1*s,.45,2.62,.85,1,-3.7,paint);wall(2.1*s,1.29,2.68,.092,1.09,-3.65,parquet)}
mesh(new T.PlaneGeometry(6.5,1.66),lit,p,0,1.88,-7.54)
return}
let roomLight=new T.PointLight(0xffc787,29,8,1.65);roomLight.position.set(p.position.x+(toy?3.7:-3.7),2.56,p.position.z);scene.add(roomLight);shopLights.push(roomLight)
for(let i=-3;i<=3;i++)wall(i*1.22,3.14,.16,.18,7.6,0,wood)
for(let j=0;j<4;j++){
let z=-1.6-j*1.7
for(let s of [-1,1]){
wall(3.72*s,.46,.36,2.7,.15,z,wood)
rope(p,[V(2.2*s,3.28,z),V(2.2*s,2.73,z)],.026,brass,3)
turned(p,2.2*s,2.41,z,[[0,0],[.28,0],[.3,.042],[.17,.27],[.08,.34]],brass)
turned(p,2.2*s,2.41,z,[[0,-.09],[.13,-.04],[.18,.03],[0,.07]],hot)
bulb(p,2.2*s,2.39,z,.95)
}}
for(let s of [-1,1]){
for(let j=0;j<4;j++){
let y=.66+j*.583
wall(3.59*s,y,.62,.074,5.62,-1.45,wood)
for(let i=0;i<10;i++){
let z=-1.82-i*.53
if(toy)parcel(p,s*3.56,y+.069,z,.33+.073*sin(i+j),[red,gold,teal,blue][(i+j)%4])
else{
turned(p,3.56*s,y+.053,z,[[0,0],[.165,0],[.165,.309],[.134,.36],[0,.36]],i%3?ivory:cocoa,15)
turned(p,3.56*s,y+.41,z,[[.15,0],[.16,.048],[0,.065]],brass,14)
turned(p,3.56*s,y+.176,z,[[.169,0],[.169,.09]],berry,14)}
}}
swag(p,s*1.89,3.07,-5.03,3.72,.41)}
wall(0,.46,5.48,.89,1.08,-4.78,paint)
wall(0,1.32,5.69,.109,1.22,-4.68,parquet)
for(let i=-3;i<=3;i++){
let x=i*.742
for(let y of [.59,1.18])beam(p,x-.31,y,x+.31,y,.028,.058,brass,-4.719)
for(let j of [-1,1])beam(p,x+.31*j,.59,x+.31*j,1.18,.028,.06,brass,-4.716)
if(!toy){let tier=group(p,x,1.45,-5.04);tier.scale.y=i%2?.72:1.12;cake(tier,0,0,0,.246);if(i%2===0)cake(tier,0,.26,0,.171)}
else if(abs(i)>2)parcel(p,x,1.46,-5.18,.53,i%2?blue:berry)}
label(p,0,2.67,-7.44,toy?'TREN DEL POLO':'CACAO Y CANELA').scale.setScalar(.84)
wheel(p,0,1.759,-7.32,.61,.133,leaf)
for(let i=0;i<22;i++)bulb(p,.61*cos(i*.286),1.76+.61*sin(i*.286),-7.153,.35)
for(let s of [-1,1]){
let X=s*2.28
turned(p,X,.46,-2.88,[[.39,0],[.416,.08],[.13,.18],[.084,.74],[.42,.79],[.59,.85],[.59,.928],[0,.93]],wood)
if(!toy){cake(p,X,1.4,-2.88,.218)
for(let t of [-1,1]){
turned(p,X+.38*t,1.4,-2.91,[[.091,0],[.13,.185],[.119,.193],[.104,.174],[0,.174]],ivory,20)
wheel(p,X+.38*t+.129,1.49,-2.91,.061,.016,ivory)}
}else parcel(p,X,1.4,-2.88,.56,berry)}
if(toy){
let locomotive=group(scene);trains.push(locomotive)
for(let j=0;j<3;j++){
let c=group(locomotive,-j*.58,0,0);for(let s of [-1,1]){beam(c,-.219,.112,.218,.112,.026,.023,brass,.169*s);for(let x of [-.16,.16]){let a=turned(c,x,.071,.158*s,[[0,0],[.06,0],[.06,.012],[0,.012]],dark,16);a.rotation.x=PI/2*s}}
beam(c,-.23,.14,.23,.14,.188,.29,j===0?red:teal,.15)
for(let x of [-.16,.16])for(let s of [-1,1])wheel(c,x,.072,.15*s,.063,.018,brass)
if(j===0){for(let s of [-1,1]){slab(c,[[-.195,.27],[-.058,.27],[-.058,.391],[-.195,.391]],.013,lit,.177*s,.006)}turned(c,.134,.22,0,[[.068,0],[.048,.18],[.082,.198],[.08,.22]],dark)
beam(c,-.22,.32,0,.32,.22,.31,berry,.16);beam(c,-.26,.46,.04,.46,.04,.352,gold,.18)}
else parcel(c,0,.242,0,.254,j===1?gold:berry)}
for(let i=0;i<15;i++)beam(p,-1.86+i*.26,1.454,-1.78+i*.26,1.454,.03,.41,wood,-4.732)
for(let i of [-1,1])beam(p,-2,1.464,2,1.464,.024,.027,brass,-4.941+i*.134)
}else{
for(let i=-1;i<=1;i++){
let X=i*.81
turned(p,X,.47,-3.96,[[.26,0],[.25,.044],[.072,.09],[.054,.62],[.26,.64],[.27,.71],[0,.72]],brass)
turned(p,X,1.16,-3.96,[[.27,0],[.279,.107],[0,.124]],berry)}}
}

function cottage(x,z,rot,k){
let p=group(village,x,0,z);p.rotation.y=rot
let h=6.12+R()*1.1+[.1,1.4,.45,.3,1.6][k%5],b=4.1,peak=h+[4.9,2.7,3.04,4.39,3.52][k%5]+R()*.46
let hero=abs(z-6.1)<.01;room(p,k,hero);slab(p,[[-b,3.28],[b,3.28],[b,h],[0,peak],[-b,h]],8,houseColors[k%4])
for(let i of [-4,-1.28,1.28,4])beam(p,i,0,i,h,.22,.25,wood,.18)
for(let y of [3.4,h])beam(p,-b,y,b,y,.23,.24,wood,.18)
for(let s of [-1,1]){
beam(p,0,peak,s*4.85,h-.73,.4,9.4,wood,.75)
beam(p,0,peak+.32,s*4.9,h-.45,.38,9.5,snow,.8)
beam(p,s*1.45,h,s*1.45,peak-1.68,.17,.18,wood,.14)
beam(p,s*3.85,h-.2,s*2.72,h-1.42,.16,.2,wood,.16)

for(let i=0;i<24;i++){
let t=i/24,X=s*4.8*t,Y=peak+(h-peak-.68)*t-.27
bulb(p,X,Y,.82,.45,i%4?0xffb52d:0xff3921)
if(i%3===0)turned(p,X,Y,.68,[[0,-R()*.55],[.05,-.08],[.08,.09]],snow,7)}
}
for(let u of [-2.64,0,2.64])windowPane(p,u,3.94,.11,1.29,1.65)
windowPane(p,0,h+.42,.12,1.45,1.74)
for(let j=-1;j<=1;j++){
let arr=[];for(let i=0;i<=20;i++){let u=i/20,v=3.58-(j===0?.104:.48)*sin(PI*u),X=j*2.64+(u-.5)*2.64;arr.push(V(X,v,.52));bulb(p,X,v,.69,.33,i%5?0xffd957:0xff3022)}
rope(p,arr,.15,leaf)}
turned(p,2.1,h+.9,-2,[[.59,-2],[.59,3.41],[.71,3.46],[.71,3.75],[.46,3.81]],stone,8)
if(k%3===0&&!hero){
for(let i=0;i<26;i++){
let X=-3.7+i*.29
let m=i%2?red:snow
let g=new T.PlaneGeometry(.295,1.85,1,12),pos=g.attributes.position
for(let j=0;j<pos.count;j++){let a=.925-pos.getY(j);pos.setXYZ(j,X+pos.getX(j),3.29-.31*a-.38*Math.pow(a/1.85,6),.4+1.33*sin(a*.83))}
g.computeVertexNormals();mesh(g,m,p);bulb(p,X,2.35,1.77,.38)
}}else{
beam(p,-3.9,3.68,3.9,3.68,.17,1.5,wood,1.26)
beam(p,-3.9,4.43,3.9,4.43,.1,.13,snow,1.33)
for(let i=0;i<=26;i++){
let X=-3.9+i*.3;turned(p,X,3.71,1.22,[[.067,0],[.039,.19],[.09,.27],[.044,.34],[.049,.7]],wood,8);bulb(p,X,4.32,1.34,.27)}
}
for(let i of [-1,1])for(let j of [-1,1]){
let X=2.64*i+j*.93
beam(p,X,3.94,X,5.69,.35,.14,k%2?leaf:red,.27)
for(let k=0;k<6;k++)beam(p,X-.15,4.1+k*.27,X+.15,4.1+k*.27,.05,.07,wood,.36)}

facade(p,k,h,peak);mist.push([p,V(2.1,h+4.72,-2)])
}
for(let s of [-1,1])for(let i=0;i<6;i++)cottage(s*10.8,16-i*9.9,-s*PI/2,i+(s+1)*2)
for(let i=-2;i<=2;i++)cottage(i*9,-39,0,i+2)
belfry();function tower(x,z,h,r){
let p=group(village,x,0,z)
turned(p,0,0,0,[[r*1.19,0],[r,6],[r,h-2],[r*1.14,h-1],[r*1.15,h],[0,h]],stone,36)
for(let y of [h-5,h-1,h])turned(p,0,y,0,[[r,0],[r*1.19,.11],[r*1.19,.34],[r,.45]],snow)
turned(p,0,h,0,[[0,0],[r*1.42,0],[r*1.45,.3],[r*1.11,1],[r*.63,r*1.6],[r*.28,r*2.85],[.08,r*4.6]],blue,44)
for(let i=0;i<13;i++){let a=i*PI*2/13;let w=group(p,r*sin(a),h-4,r*cos(a));w.rotation.y=a;windowPane(w,0,0,0,r*.32,2.21)}
for(let i=0;i<32;i++)bulb(p,r*1.46*sin(i*PI/16),h+.24,r*1.46*cos(i*PI/16),.78)
bulb(p,0,h+r*4.6,0,2)}
for(let i=-3;i<=3;i++)tower(i*6-9,-64+abs(i)*3,30-abs(i)*4+R()*4,3.15)
for(let i=-2;i<=2;i++)tower(i*7-9,-48,16+R()*4,2.65)
let road=surface(0xb9c6df,'cobblestone_05',14);road.roughness=.38
let floor=mesh(new T.PlaneGeometry(90,100),road,scene,0,0,-20);floor.rotation.x=-PI/2;floor.receiveShadow=true
for(let s of [-1,1]){
let g=new T.PlaneGeometry(25,100,55,140),a=g.attributes.position
for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i);a.setZ(i,(x*s>-8.96?.173:.32)+.087*sin(x*1.6+y)+.07*cos(y*2.2)+.04*R()-.48*Math.exp(-1*(.7*(x*s+12.5))**2))}
g.computeVertexNormals();let m=snow.clone();m.map=m.map.clone();m.map.repeat.set(5,20);let f=mesh(g,m,scene,s*19,0,-20);f.rotation.x=-PI/2;f.receiveShadow=true}

const pine=group(scene,3.6,0,-10)
let needles=[],colors=[]
function triangle(a,b,c,l){needles.push(...a,...b,...c);for(let k=0;k<3;k++)colors.push(.08*l,.28*l,.20*l)}
for(let i=0;i<26;i++){
let h=1.7+i*.404,r=4.4*(1-i/28)
for(let j=0;j<24;j++){
let a=j*.262+i*1.13,b=r*(.75+.28*R())
for(let k=0;k<16;k++){
let u=k/16,d=b*u,y=h-u*.94+.5*u*u*u
for(let side of [-1,1]){
let A=a+side*(.04+R()*.12),D=d+.21+R()*.48
let v=[d*cos(a),y,d*sin(a)],w=[D*cos(A),y+.12+R()*.3,D*sin(A)]
for(let t=0;t<4;t++){let z=t/4,x=v[0]*(1-z)+z*w[0],Y=y*(1-z)+z*w[1],Z=v[2]*(1-z)+z*w[2]
triangle([x,Y,Z],[x+.13*cos(A+1.5),Y+.02,Z+.13*sin(A+1.5)],[x+.38*cos(A),Y+.08+R()*.23,Z+.38*sin(A)],R()*.74+.18+(R()<.12?2:0))}
}}}}
let ng=new T.BufferGeometry;ng.setAttribute('position',new T.Float32BufferAttribute(needles,3));ng.setAttribute('color',new T.Float32BufferAttribute(colors,3))
let foliage=mesh(ng,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x12332b}),pine);ng.computeVertexNormals();foliage.castShadow=true
function wind(m){m.onBeforeCompile=s=>{s.uniforms.t=clock;s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=position.y*.008*sin(t*1.4+position.z*1.7+position.y*.5);')}}
wind(foliage.material)
let decor=group(pine)
for(let i=0;i<820;i++){
let u=i/820,a=u*PI*28,r=4.37*(1-u)+.24,y=1.35+u*10.95+.18*sin(a*3),x=r*cos(a),z=r*sin(a)
bulb(pine,x,y,z,.38+R()*.37,i%7?0xffbc3d:0xff3520)
if(i%7==0)turned(decor,x,y-.18,z,[[0,-.24],[.11,-.18],[.19,-.04],[.18,.07],[.13,.15],[.05,.18],[.05,.25],[0,.25]],i%2?gold:red,14)}
for(let i=0;i<16;i++){
let a=i*2.4,d=3.8+R()*1.12,p=group(decor,d*cos(a),0,d*sin(a));p.rotation.y=a*.35
let h=.46+R()*.69,b=.41+R()*.28
let paper=[red,leaf,blue][i%3]
turned(p,0,0,0,[[b*.87,0],[b,.04],[b,h],[b*1.08,h],[b*1.08,h+.16],[0,h+.16]],paper,24)
turned(p,0,0,0,[[b*1.09,h+.025],[b*1.09,h+.064]],gold,24)
for(let j=0;j<4;j++){
let A=PI*j/2,x=cos(A),z=sin(A)
rope(p,[V(0,h+.21,0),V(.28*x,h+.46,.28*z),V(.38*x,h+.31,.38*z),V(0,h+.185,0)],.044,gold)
rope(p,[V(0,h+.2,0),V(b*1.11*x,h+.18,b*1.11*z),V(b*1.11*x,h,b*1.11*z),V(b*1.04*x,.01,b*1.04*z)],.045,gold)}}
for(let j=0;j<7;j++){
let arr=[]
for(let i=0;i<=80;i++){let a=PI*2*i/80,r=4.35-j*.495,y=1.66+j*1.38-.35*sin(a*4)
arr.push(V(r*sin(a),y,r*cos(a)))}
rope(decor,arr,.047,gold,124)}

let star=[];for(let i=0;i<16;i++){let a=i*PI/8,r=i%2?.24:i%4?.63:1;star.push([r*cos(a),12.63+r*sin(a)])}
slab(decor,star,.26,hot,.13);bulb(pine,0,12.63,.3,5)
for(let s of [-1,1])for(let i=0;i<4;i++){
let p=group(village,s*6.92,0,5-i*10)
turned(p,0,0,0,[[.41,0],[.36,.14],[.32,.18],[.24,.29],[.19,.36],[.18,.81],[.22,.86],[.19,.95],[.094,1],[.092,3.32],[.18,3.39],[.15,3.54],[.43,3.67],[.42,3.74],[0,3.75]],dark)
turned(p,0,3.73,0,[[.29,0],[.46,.82],[.44,.86]],hot,8)
turned(p,0,4.55,0,[[0,0],[.56,0],[.57,.09],[.41,.16],[.26,.33],[.14,.37],[.08,.52],[0,.61]],dark,8)
turned(p,0,4.61,0,[[.54,.06],[.35,.24],[.12,.38],[0,.41]],snow,12)
for(let j=0;j<8;j++){let a=j*PI/4;rope(p,[V(.29*cos(a),3.72,.29*sin(a)),V(.46*cos(a),4.58,.46*sin(a))],.028,dark,2)}
bulb(p,0,4.08,.51,2.78)
for(let j=0;j<48;j++){let a=j*.24;bulb(p,.18*cos(a),1.12+j*.043,.18*sin(a),.22)}
}

for(let s of [-1,1]){
for(let j=0;j<4;j++){
let p=group(village,s*9.32,0,16-j*9.9);p.rotation.y=-s*PI/2
swag(p,0,5.91,0,7.52,.82)
for(let x of [-3.68,3.68]){
let v=[];for(let a=0;a<42;a++){let y=.46+a*.117;v.push(V(x+.134*sin(y*6),y,.134*cos(y*6)));if(a%2===0)bulb(p,x+.134*sin(y*6),y,.19,.38)}
rope(p,v,.09,leaf,51)}
}}
for(let z of [-18,-28]){
let p=group(village,0,0,z);swag(p,0,8.3,0,19.6,2.1)
for(let i=-3;i<=3;i++){let a=group(p,i*2.26,5.17+.138*i*i,0)
rope(a,[V(0,.34,0),V(0,1.12,0)],.014,brass,3)
let pts=[];for(let j=0;j<10;j++){let r=j%2?.174:.41;pts.push([r*sin(j*.628),r*cos(j*.628)])}
slab(a,pts,.048,hot,0);bulb(a,0,0,.18,1.6)}}
scene.updateMatrixWorld()
function bake(p){
let batches=new Map,inv=p.matrixWorld.clone().invert()
p.traverse(o=>{if(o.isMesh){let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(g)}})
p.clear();for(let [m,gs] of batches){let o=mesh(mergeGeometries(gs),m,p);o.castShadow=!m.isMeshBasicMaterial;o.receiveShadow=o.castShadow}}
function sprites(list,smoke=false){
let g=new T.BufferGeometry,pts=[],tints=[],sizes=[]
for(let [p,v,size,color] of list){pts.push(...v.clone().applyMatrix4(p.matrixWorld).toArray());tints.push(...new T.Color(color).toArray());sizes.push(size)}
g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('tint',new T.Float32BufferAttribute(tints,3));g.setAttribute('radius',new T.Float32BufferAttribute(sizes,1))
let m=new T.ShaderMaterial({uniforms:{t:clock,H:screenHeight},transparent:true,depthWrite:false,blending:smoke?T.NormalBlending:T.AdditiveBlending,vertexShader:`
uniform float t,H;attribute vec3 tint;attribute float radius;varying vec3 col;varying float a;
void main(){vec3 p=position;float r=radius;col=tint;a=.8+.2*sin(t*3.+p.x*5.+p.y*8.);
${smoke?'float u=fract(radius+t*.136);p+=vec3(u*(3.+sin(t+u*5.)),u*7.,sin(u*6.+t)*u);r=.65+u*3.;a=.11*(1.-u);':''}
vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(r*H/-v.z,1.,460.);}`,fragmentShader:`
varying vec3 col;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;float f=max(0.,1.-d);gl_FragColor=vec4(col,a*(${smoke?'f*f':'f*f*f*.68+1.8*exp(-180.*d*d)'}));}`})
scene.add(new T.Points(g,m))}
const screenHeight={value:1080}
sprites(bulbs);sprites(mist.flatMap(([p,v])=>Array.from({length:26},(_,i)=>[p,v,i/26,0xd9e4ff])),true)
bake(village);bake(decor)
const sun=new T.DirectionalLight(0xb7d2ff,1.76);sun.position.set(-22,38,14);sun.target.position.z=-8;scene.add(sun,sun.target);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:100});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.052
scene.add(new T.HemisphereLight(0x96b6ff,0x655484,1.01))
let lights=[]
for(let [x,y,z] of [[-8,3,5],[8,3,5],[-8,3,-5],[8,3,-5],[-8,3,-15],[8,3,-15],[3,4,-4],[2,9,-6]]){
let l=new T.PointLight(0xff932c,67,15);l.position.set(x,y,z);scene.add(l);lights.push(l)}
scene.fog=new T.FogExp2(0x414581,.0091)
const sky=mesh(new T.SphereGeometry(175,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:clock},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
uniform float t;varying vec3 v;
void main(){vec3 d=normalize(v);float h=max(d.y,0.);float x=atan(d.x,-d.z);float b=sin(4.*x+t*.15)+.4*sin(8.*x-t*.24)+.1*sin(24.*x+t*.33);
vec3 c=mix(vec3(.38,.46,.75),vec3(.018,.034,.135),smoothstep(.02,.5,h));
float a=h-.32-.085*b; c+=vec3(.02,.54,.41)*exp(-abs(a)*(a<0.?49.:8.))*(.65+.2*b+.07*sin(145.*x+t));
vec2 p=vec2(x,h)*190.;float r=fract(sin(dot(floor(p),vec2(13.61,78.21)))*43458.);if(r>.979)c+=smoothstep(.23,.0,length(fract(p)-.5))*(.6+.27*sin(t+r*392.));
gl_FragColor=vec4(pow(c,vec3(2.2)),1.);}`}))
// Layered, continuous snowy ridges enclosing the village.
for(let layer=0;layer<2;layer++){
let g=new T.PlaneGeometry(1,1,360,34),a=g.attributes.position
for(let j=0;j<=34;j++)for(let i=0;i<=360;i++){
let angle=i*PI/180,u=j/34,r=39+layer*29+u*27+5*sin(angle*6+layer)
let ridge=16+12*layer+6*sin(angle*9+layer*2)+3.5*sin(angle*21)+2*sin(angle*43+layer)+1.8*sin(angle*72)
let y=-3+u*u*(ridge+3)+u*1.3*sin(i*1.35+j*.56)+u*R()
a.setXYZ(j*361+i,r*sin(angle),y,-13+r*cos(angle))}
g.computeVertexNormals()
let mountain=snow.clone();mountain.side=T.DoubleSide;mountain.color.setHex(layer?0x879cc2:0x49688a);mountain.map=mountain.map.clone();mountain.map.repeat.set(28,4)
mesh(g,mountain)}

let flakes=[];for(let i=0;i<4600;i++)flakes.push(54*R()-27,30*R(),64*R()-42)
let flg=new T.BufferGeometry;flg.setAttribute('position',new T.Float32BufferAttribute(flakes,3))
scene.add(new T.Points(flg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:clock},vertexShader:'uniform float t;void main(){vec3 p=position;p.y=mod(p.y-t*(.62+.37*sin(p.x)),30.);p.x+=sin(t*.7+p.z)+.4*sin(t+p.y);if(abs(p.x)>9.95&&p.y<12.)p.y+=15.;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(46./-v.z,1.,11.);}',fragmentShader:'void main(){gl_FragColor=vec4(.87,.93,1.,.79*smoothstep(.5,.12,length(gl_PointCoord-.5)));}'})))
const fir=await new GLTFLoader().loadAsync('fir.gltf')
for(let s of [-1,1]){
let f=fir.scene.children[2].clone(),size=new T.Box3().setFromObject(f).getSize(V());f.scale.setScalar(5/size.y);f.position.set(s*8.35,.22,-1);scene.add(f);f.traverse(o=>{if(o.isMesh){wind(o.material);o.castShadow=true}})}
const flight=group(),legs=[],team=[]
function loft(parent,sections,m){
let rows=sections.map(q=>V(...q)),curve=new T.CatmullRomCurve3(rows),g=new T.BufferGeometry,pts=[],ix=[],uv=[]
for(let i=0;i<=32;i++){
let u=i/32,v=curve.getPoint(u),dir=curve.getTangent(u),a=Math.atan2(dir.y,dir.x),k=u*(sections.length-1),n=Math.min(sections.length-2,Math.floor(k)),r=T.MathUtils.lerp(sections[n][3],sections[n+1][3],k-n)
for(let j=0;j<14;j++){
let A=j*PI/7;uv.push(j/14,u);pts.push(v.x-sin(a)*r*cos(A),v.y+cos(a)*r*cos(A),v.z+r*.78*sin(A))
if(i){let b=i*14+j,c=i*14+(j+1)%14;ix.push(b-14,c-14,b,b,c-14,c)}
}}
g.setIndex(ix);g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();return mesh(g,m,parent)}
let fur=surface(0x9f5531),leather=surface(0x34181a)
for(let i=0;i<4;i++){
let p=group(flight,3.6+i*3.38,0,0);team.push(p)

loft(p,[[-1,.11,0,.018],[-.86,.09,0,.283],[-.62,.04,0,.399],[-.23,.027,0,.358],[.21,0,0,.446],[.52,.09,0,.407],[.72,.32,0,.315],[.854,.61,0,.256],[.985,.89,0,.218],[1.07,.966,0,.046]],fur)
let tail=group(p,-.83,.16,0);p.userData.tail=tail
loft(tail,[[0,0,0,.073],[-.16,.02,0,.123],[-.33,.12,0,.066],[-.416,.19,0,.002]],snow)
for(let s of [-1,1]){
for(let f of [-1,1]){
let hip=group(p,.57*f,-.07,.17*s),knee=group(hip,0,-.61,0)
loft(hip,[[0,.17,0,.02],[0,0,0,.19],[0,-.35,0,.14],[0,-.65,0,.06]],fur)
loft(knee,[[0,.05,0,.071],[0,-.47,0,.045],[.09,-.57,0,.085],[.15,-.63,0,.01]],leather)
legs.push({hip,knee,f,s,i})}}
rope(p,[V(.54,.47,.25),V(.93,.32,0),V(.54,.47,-.25)],.075,red)
}
const glove=surface(0xffffff),lacquer=new T.MeshPhysicalMaterial({clearcoat:.66,clearcoatRoughness:.23,roughness:.45}),velvet=new T.MeshPhysicalMaterial({sheen:.64,sheenColor:0xec6661,roughness:.85});let sleigh=group(flight)
slab(sleigh,[[-1.96,.95],[-1.44,-.56],[1.07,-.56],[1.72,.52],[1.32,.33],[.8,.02],[-.51,.02],[-1.04,.75]],1.56,lacquer,.78,.12)
for(let s of [-1,1]){
rope(sleigh,[V(-2,-.91,s*.81),V(1.13,-.91,s*.81),V(1.92,-.5,s*.81),V(1.88,-.18,s*.81),V(1.62,-.26,s*.81)],.059,gold)
rope(sleigh,[V(-1.94,.95,s*.88),V(-1.12,.77,s*.88),V(-.42,.04,s*.88),V(.79,.02,s*.88),V(1.76,.51,s*.88)],.077,gold)
for(let x of [-1,.75])rope(sleigh,[V(x,-.52,s*.8),V(x,-.91,s*.8)],.069,gold,3)
}
const oldDriver=new T.Group;turned(oldDriver,-.22,0,0,[[.61,-.24],[.79,.07],[.82,.29],[.757,.54],[.67,.704],[.52,.87],[.39,.977],[0,1]],velvet)
const cream=surface(0xfff3db),eyes=surface(0x211423),blush=surface(0xfa8268),skin=surface(0xffb486),saddle=surface(0x642319)
cream.emissive.setHex(0x292032);velvet.emissive.setHex(0x30020a);eyes.roughness=.19
const blinks=[],earTips=[]
function sculpt(p,x,y,z,w,h,d,m){
let a=turned(p,x,y,z,[[0,-1],[.42,-.92],[.77,-.68],[.95,-.36],[1,.04],[.92,.48],[.65,.83],[.31,.97],[0,1]],m,16);a.scale.set(w,h,d);return a}

const harts=[],amber=surface(0x8b4d24),lash=surface(0x311614),tan=surface(0xd9955b),bone=surface(0xad7242),shell=surface(0xb56350),milk=surface(0xffe4b8),black=surface(0x170e11)
black.roughness=.16;amber.roughness=.25
const ruby=new T.MeshPhysicalMaterial({color:0xb70e15,emissive:0x860209,roughness:.29,clearcoat:.55})
function dress(p,i){
const pivot=group(p,.955,.816,0),q=group(pivot,-.955,-.816,0)
harts.push({pivot,q,gazes:[]})
const face=(...a)=>sculpt(q,...a)
loft(q,[[.748,.962,0,.01],[.847,.97,0,.21],[.991,.98,0,.298],[1.136,.966,0,.305],[1.236,.951,0,.254],[1.342,.905,0,.177],[1.525,.877,0,.139],[1.595,.873,0,.01]],fur)
loft(q,[[1.067,.797,0,.036],[1.219,.812,0,.155],[1.367,.819,0,.156],[1.48,.831,0,.136],[1.561,.845,0,.06]],cream)
face(1.545,.919,0,.112,.096,.153,i===3?ruby:black)
face(1.566,.987,.046,.027,.012,.038,cream)
loft(p,[[.946,.69,0,.136],[.876,.452,0,.222],[.754,.191,0,.243],[.657,-.082,0,.156],[.47,-.37,0,.004]],cream)
for(let j=0;j<6;j++){
 let z=(j-2.5)*.049
 loft(q,[[1.12,1.174,z,.044],[1.074,1.259,z,.051],[.982,1.316+.028*cos(j*3),z,.036],[.875+.026*j,1.327+.047*sin(j*4),z,.002]],j%3?fur:tan)
}
for(let s of [-1,1]){
let ear=group(q,.913,1.063,.15*s);earTips.push(ear)
loft(ear,[[0,0,0,.057],[-.104,.079,.089*s,.114],[-.228,.154,.179*s,.089],[-.367,.23,.248*s,.002]],fur)
loft(ear,[[-.015,.01,.063*s,.018],[-.108,.089,.149*s,.073],[-.224,.16,.224*s,.056],[-.332,.219,.249*s,.002]],shell)
const twig=(...pts)=>loft(q,pts.map(([x,y,z,r])=>[x,1.12+(y-1.12)*(.89+.039*i),s*z,r]),bone)
twig([1,1.115,.13,.065],[.938,1.307,.194,.059],[.713,1.489,.29,.051],[.445,1.563,.374,.048],[.277,1.677,.424,.038],[.204,1.895,.437,.002])
twig([.91,1.319,.196,.047],[1.027,1.453,.21,.04],[1.104,1.657,.195,.002])
twig([.722,1.464,.281,.04],[.767,1.649,.319,.038],[.738,1.794,.341,.026],[.772,1.893,.339,.001])
twig([.449,1.55,.37,.048],[.494,1.742,.392,.045],[.46,1.918,.413,.022],[.49,2.007,.45,.001])
twig([.49,1.736,.39,.031],[.582,1.823,.413,.024],[.615,1.927,.43,.001])
face(1.09,.897,s*.176,.184,.141,.085,tan)
let socket=group(q,1.176,1.01,.214*s);socket.rotation.y=.41*s
let eye=group(socket);blinks.push(eye)
sculpt(eye,0,0,0,.115,.115,.048,lash)
sculpt(eye,.004,-.008,s*.012,.107,.104,.048,milk)
let iris=group(eye,.021,0,s*.039);harts[i].gazes.push(iris)
sculpt(iris,0,0,0,.085,.096,.037,amber)
sculpt(iris,.007,.009,s*.013,.067,.08,.036,black)
sculpt(iris,.034,.054,s*.046,.021,.022,.01,hot)
sculpt(iris,-.027,-.034,s*.045,.009,.009,.006,cream)
loft(eye,[[-.125,.015,0,.002],[-.077,.088,s*.019,.012],[.003,.109,s*.022,.014],[.091,.063,0,.004]],lash)
loft(q,[[1.011,1.137,.202*s,.003],[1.092,1.179,.185*s,.024],[1.166,1.17,.165*s,.022],[1.234,1.134,.148*s,.002]],leather)
face(1.613,.923,.097*s,.031,.025,.021,lash)
rope(q,[V(1.26,.836,.129*s),V(1.316,.788,.121*s),V(1.431,.784,.106*s),V(1.522,.803,.079*s)],.009,lash)
for(let j=0;j<4;j++)face(1.344+j*.036,.854+.018*cos(4*j),s*(.141-j*.007),.007,.007,.007,leather)
rope(p,[V(.49,.42,.2*s),V(.7,.22,.37*s),V(.95,.29,.235*s)],.052,velvet)
for(let j=0;j<3;j++)sculpt(p,.58+j*.13,.28-.062*sin(j*1.5),s*(.366-.045*abs(j-1)),.047,.062,.036,brass)

}}
team.forEach(dress)
const brows=[],cheeks=[],whiskers=[],pupils=[];let head=group(oldDriver,-.03,1.32,0);head.scale.set(1.19,1.13,1.28)
// Continuous face with cheek pads, recessed sockets, nose bridge and smile creases.
const complexion=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.61,sheen:.16,sheenColor:0xffad8c})
let faceGeo=new T.LatheGeometry(Array.from({length:86},(_,j)=>{
let t=(j/85-.5)*PI
return new T.Vector2(.436*cos(t)*(1-.066*sin(t*3)),.462*sin(t))}),144)
let fp=faceGeo.attributes.position,fc=[],happy=[]
const bell=(x,w)=>Math.exp(-((x/w)**2))
for(let i=0;i<fp.count;i++){
let x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i),q=abs(z),front=T.MathUtils.smoothstep(x,.04,.29)
let cheek=bell(q-.231,.131)*bell(y+.058,.126)*front,bridge=bell(z,.071)*bell(y-.046,.162)*front
let tip=bell(z,.109)*bell(y+.039,.079)*front,wing=bell(q-.084,.049)*bell(y+.062,.043)*front
let socket=bell(q-.169,.104)*bell(y-.085,.074)*front,crease=bell(q-.15+y*.38,.014)*bell(y+.087,.066)*front
x+=.065*cheek+.06*bridge+.113*tip+.039*wing-.036*socket-.008*crease
fp.setXYZ(i,x,y,z);happy.push(x+.018*cheek,y+.027*cheek,z+.009*Math.sign(z)*cheek)
let warm=cheek*.71+tip*.58+wing*.21,grain=.982+.032*R()
fc.push(.96*grain,(.51-.271*warm-.14*socket)*grain,(.332-.124*warm-.10*socket)*grain)}
faceGeo.setAttribute('color',new T.Float32BufferAttribute(fc,3));faceGeo.morphAttributes.position=[new T.Float32BufferAttribute(happy,3)];faceGeo.computeVertexNormals()
let faceMesh=mesh(faceGeo,complexion,head)
const iris=new T.MeshPhysicalMaterial({color:0x36635e,roughness:.26,clearcoat:.8}),pupil=surface(0x150e13),lid=surface(0xbb674b),white=surface(0xfff1d8)
let specs=new T.MeshPhysicalMaterial({color:0xffd984,metalness:.72,roughness:.19})
for(let s of [-1,1]){
sculpt(head,-.075,-.025,.409*s,.102,.117,.069,blush)
sculpt(head,.522,-.079,.064*s,.009,.011,.019,surface(0x7b352b))
let socket=group(head,.394,.082,.167*s);socket.rotation.y=-s*.37
let blink=group(socket);blink.scale.set(1.18,1.22,1.17);blinks.push(blink)
sculpt(blink,0,0,0,.041,.055,.079,white)
let gaze=group(blink,.029,0,-s*.006);pupils.push(gaze)
sculpt(gaze,0,0,0,.018,.047,.045,iris)
sculpt(gaze,.011,0,0,.013,.032,.031,pupil)
sculpt(gaze,.024,.019,.012,.006,.012,.011,hot)
sculpt(gaze,.022,-.012,-.017,.004,.004,.005,white)
rope(blink,[V(.014,-.004,-.077),V(.033,.046,-.028),V(.033,.05,.025),V(.013,.001,.077)],.009,leather)
rope(socket,[V(.008,-.016,-.079),V(.027,-.049,0),V(.009,-.017,.079)],.009,lid)
for(let j=0;j<2;j++)rope(head,[V(.341,.057-j*.018,.249*s),V(.307,.071-j*.026,.294*s),V(.277,.084-j*.036,.325*s)],.003,lid)
let ring=wheel(head,.524,.039,s*.185,.124,.008,specs);ring.rotation.y=PI/2-.19*s
rope(head,[V(.509,.062,.296*s),V(.235,.085,.396*s),V(-.12,.073,.437*s)],.009,specs)
let brow=group(head);brows.push(brow)
loft(brow,[[.348,.142,.28*s,.004],[.382,.178,.217*s,.032],[.42,.177,.146*s,.036],[.422,.153,.085*s,.016]],cream)
let moustache=loft(head,[[.537,-.109,.003*s,.021],[.519,-.125,.075*s,.048],[.481,-.141,.148*s,.054],[.429,-.132,.213*s,.041],[.396,-.097,.265*s,.006]],cream)
whiskers.push(moustache)
for(let j=0;j<6;j++){
let x=.426-j*.023,y=-.284-.037*j,z=s*(.12+.044*j)
let curl=[];for(let k=0;k<17;k++){let a=k*.309,r=.08-.0036*k;curl.push(V(x+.074+.015*sin(a),y+r*cos(a),z+s*r*sin(a)))}
rope(head,curl,.021,cream,24)}
for(let j=0;j<10;j++){
let f=j/9,z=.402*f*s,x=.401-.244*f*f,len=.694-.24*f*f+.032*sin(4*j+s)
loft(head,[[x,-.147,z,.049],[x+.043,-.252,z,.085],[x+.075,-.34,z*.92,.079],[x+.128+.038*sin(j),-len*.77,z*.91,.091],[x+.115,-len*.94,z*.88+.043*sin(j),.059],[x+.067,-len,z*.77+.042*cos(j),.012]],cream)}
for(let j=0;j<7;j++){
let z=.322*s,x=.182-.059*j
loft(head,[[x,.247,z,.049],[x+.008,.134,z*1.21,.077],[x-.028,.011,z*1.26,.063],[x-.076,-.118,z*1.19,.012]],cream)}
}
sculpt(head,.57,-.185,0,.005,.013,.095,white);const smile=sculpt(head,.546,-.199,0,.025,.036,.112,surface(0x5e2020))
const lip=sculpt(head,.571,-.22,0,.006,.012,.06,blush)
rope(head,[V(.543,.068,-.078),V(.562,.093,0),V(.543,.068,.078)],.01,specs)
for(let s of [-1,1])rope(head,[V(.558,-.198,.044*s),V(.54,-.18,.115*s),V(.492,-.141,.173*s)],.009,wine)
loft(head,[[0,.309,0,.454],[-.095,.543,-.072,.353],[-.243,.714,-.295,.219],[-.23,.666,-.522,.124],[-.139,.447,-.629,.026]],velvet)
for(let i=0;i<36;i++)sculpt(head,.415*cos(i*PI/18),.346+.029*sin(i*PI/18),.405*sin(i*PI/18),.113,.105,.112,cream)
let pom=sculpt(head,-.139,.394,-.63,.142,.149,.151,cream)

// Turned-down shearling lapels, braided edging and a brass clasp.
for(let s of [-1,1]){
loft(oldDriver,[[-.43,.88,.41*s,.085],[-.22,.77,.507*s,.109],[.061,.639,.53*s,.093],[.304,.477,.414*s,.075],[.459,.339,.171*s,.037]],cream)
rope(oldDriver,[V(-.43,.789,.482*s),V(-.184,.647,.567*s),V(.09,.535,.583*s),V(.30,.394,.46*s),V(.433,.29,.31*s)],.017,brass)
for(let j=0;j<11;j++){
let f=j/10
sculpt(oldDriver,-.39+.7*f,.841-.365*f,(.475+.095*sin(f*PI))*s,.048,.056,.048,cream)}
}
let clasp=wheel(oldDriver,.125,.479,.608,.079,.019,specs)
sculpt(oldDriver,.125,.479,.609,.066,.066,.037,teal)

for(let side of [-1,1]){
for(let j=0;j<7;j++){
let a=.19+j*.159,rad=.78-.032*j
let x=-.22+rad*cos(a),z=side*rad*sin(a)
sculpt(oldDriver,x,.682,z,.064,.093,.062,cream)}
for(let k=0;k<3;k++){
let x=-.49+k*.144
rope(sleigh,[V(x,.18,side*.811),V(x+.06,.272,side*.812),V(x+.048,.394,side*.789)],.011,brass,9)
for(let j=0;j<2;j++)rope(oldDriver,[V(x+.062,.248+j*.061,.812*side),V(x+.096,.27+j*.061,.814*side),V(x+.119,.303+j*.061,.81*side)],.008,brass,7)}}
const buttons=surface(0xe6a432);buttons.metalness=.7;buttons.roughness=.21
for(let i=0;i<3;i++)sculpt(oldDriver,.437-i*.038,.27+i*.145,.166,.048,.048,.034,buttons)
for(let s of [-1,1]){
for(let i=0;i<5;i++){
let a=i*.165
loft(head,[[.245-a*.5,-.047,s*(.318+.054*i/5),.038],[.296-a*.47,-.136,s*.35,.064],[.32-a*.41,-.261,s*.34,.037],[.414-a*.42,-.33,s*.24,.004]],cream)}
for(let i=0;i<4;i++){
let x=-1.04+i*.56
rope(sleigh,[V(x-.095,-.028,.925*s),V(x,.069,.925*s),V(x+.095,-.028,.925*s)],.013,brass,6)}
}
let arm=group(oldDriver,-.4,.79,.526)
loft(arm,[[0,0,0,.18],[-.11,.28,.16,.175],[-.2,.54,.23,.142]],velvet)
rope(arm,[V(-.341,.441,.235),V(-.253,.442,.366),V(-.103,.442,.353),V(-.058,.442,.223)],.015,brass);sculpt(arm,-.2,.52,.23,.182,.087,.17,cream)
sculpt(arm,-.22,.71,.24,.139,.207,.119,glove)
sculpt(arm,-.107,.685,.26,.075,.112,.098,glove)
loft(oldDriver,[[-.3,.78,-.35,.18],[.12,.52,-.53,.17],[.7,.65,-.46,.12]],velvet)
sculpt(oldDriver,.68,.65,-.46,.18,.14,.147,glove)
turned(sleigh,-1.158,.26,0,[[.34,0],[.59,.44],[.52,.89],[.27,1.15],[.19,1.22],[.32,1.39],[0,1.44]],wine)
for(let s of [-1,1]){
rope(sleigh,[V(-1.65,.246,.92*s),V(-1.26,-.322,.92*s),V(.92,-.32,.92*s),V(1.41,.12,.92*s)],.032,brass)
for(let i=0;i<11;i++)sculpt(sleigh,-1.26+i*.215,-.175,.91*s,.034,.036,.024,hot)
for(let j=0;j<2;j++){
let pts=[];for(let i=0;i<35;i++){let a=i*.28,r=.027+i*.009;pts.push(V(-1.297+r*cos(a),.34+r*sin(a),s*.922))}
if(!j)rope(sleigh,pts,.025,brass,50)}
}
let keyLight=new T.PointLight(0xffebd6,3.6,6);keyLight.position.set(.68,2.8,2.17);sleigh.add(keyLight)
let edge=new T.PointLight(0x99cfff,6.35,4.8);edge.position.set(-1.24,2.35,-1.19);sleigh.add(edge);let bells=new T.PointLight(0xffdfab,12,10);bells.position.set(9,1.8,2.6);flight.add(bells)
for(let i=0;i<4;i++){
let p=team[i]
for(let s of [-1,1]){
loft(p,[[.79,.41,.18*s,.04],[.71,.13,.3*s,.123],[.57,-.13,.344*s,.084],[.44,-.29,.28*s,.01]],cream)
for(let j=0;j<5;j++){
loft(p,[[.79-j*.021,.34-j*.072,.26*s,.014],[.72-j*.016,.28-j*.068,.34*s,.049],[.61-j*.019,.19-j*.061,.37*s,.005]],cream)}
rope(p,[V(.37,.29,.25*s),V(.31,.08,.36*s),V(.27,-.215,.32*s),V(.25,-.4,.12*s)],.045,saddle)
sculpt(p,.32,.066,.36*s,.072,.069,.038,brass)
}}
let train=new T.BufferGeometry,tracks=new Float32Array(450*3);train.setAttribute('position',new T.BufferAttribute(tracks,3))
let trail=new T.Points(train,new T.PointsMaterial({color:0xffbc4b,size:.05,transparent:true,opacity:.84,blending:T.AdditiveBlending,depthWrite:false}));trail.frustumCulled=false;flight.add(trail)
// The two leather traces follow each individual collar with a sag between attachments.
const traces=[-1,1].map(side=>{
let g=new T.BufferGeometry,coords=new Float32Array(65*6*3),indices=[]
for(let j=0;j<64;j++)for(let k=0;k<6;k++){
let i=j*6+k,next=j*6+(k+1)%6;indices.push(i,next,i+6,next,next+6,i+6)}
g.setIndex(indices);g.setAttribute('position',new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage))
let m=mesh(g,new T.MeshBasicMaterial({color:0xbd6b23,side:T.DoubleSide}),flight);m.frustumCulled=false
return {side,g,coords}})
function reins(t){
for(let {side,g,coords} of traces){
let anchors=[grip.clone()]
for(let a of team)anchors.push(V(.66,.215,side*.38).applyQuaternion(a.quaternion).add(a.position))
for(let j=0;j<=64;j++){
let seg=Math.min(3,Math.floor(j/16)),u=j/16-seg
let v=V().lerpVectors(anchors[seg],anchors[seg+1],u)
v.y-=sin(PI*u)*(.16+.034*sin(4*t+seg))
v.z+=side*sin(PI*u)*.21
for(let k=0;k<6;k++){let i=(j*6+k)*3;coords[i]=v.x;coords[i+1]=v.y+.018*cos(k*PI/3);coords[i+2]=v.z+.018*sin(k*PI/3)}
}
g.attributes.position.needsUpdate=true}}

function expression(t){
let beat=sin(5.2*t)

let moment=elapsed%118,hello=Math.exp(-((moment-25)**2)/3.7),laugh=.5+.5*sin(4.8*(moment-25)+.26*sin(3*t)+1.35)
head.rotation.y=-.54-.75*hello+.087*cos(t*1.42);head.rotation.x=.056*sin(t*2)+hello*.083;head.rotation.z=.037*beat+.056*hello*laugh
smile.scale.y=.019+(.012+.018*hello)*laugh;smile.scale.z=.106+.018*hello+.012*laugh;lip.position.y=-.205-.014*laugh;lip.scale.y=.007+.007*laugh
for(let j=0;j<2;j++){
brows[j].position.y=.013*hello+.007*sin(t*3+j*.75)
faceMesh.morphTargetInfluences[0]=.24+.48*hello+.22*laugh
whiskers[j].position.y=.004*beat+.008*hello;whiskers[j].rotation.x=(j?1:-1)*.046*laugh
pupils[j].position.z=(j?-.005:.005)+.009*sin(t*1.68)}

pom.position.y=.394+.08*sin(t*4.22);arm.rotation.z=.61+.24*sin(t*4.38);arm.rotation.x=.11*sin(t*3.2)
blinks.forEach((e,i)=>{let u=(t+Math.floor(i/2)*.67)%3.64;e.scale.y=(1-.96*Math.exp(-((u-.49)**2)/.004))*(i>=8?1.23-.18*hello*laugh:1)})
earTips.forEach((e,i)=>e.rotation.z=.13*sin(t*4+i)+.28*pow(Math.max(0,sin(t*1.56+i)),12))
for(let i=0;i<450;i++){let u=(i*.618+t*.47)%1;tracks[3*i]=-1.91-u*11;tracks[3*i+1]=-.68+sin(10*u+t*1.4)*.24+sin(i*5.2)*u*.85;tracks[3*i+2]=cos(i*.82)*u*.84}
train.attributes.position.needsUpdate=true}

flight.traverse(o=>{if(o.isMesh)o.castShadow=true});function ride(t){expression(t);


const stride=t*5.85+.22*sin(1.33*t)
team.forEach((p,i)=>{
 let a=stride-i*.86+.11*sin(t+i),sway=t*1.24-i*.47
 p.position.set(3.6+i*3.38+.088*cos(a),.17*i+.18*sin(a)+.16*sin(sway),.33*sin(sway)+.12*sin(a*.5))
 
const {pivot,gazes}=harts[i]
pivot.rotation.set(.042*sin(a-.7),-.16-.127*sin(sway+.6)-.18*(i===3?1:0),-.074*cos(a-.36)+.048*sin(t*1.7+i))
p.userData.tail.rotation.z=.158*sin(a-.89)+.105*cos(sway)
gazes.forEach(g=>{g.position.x=.013+.009*sin(t*1.48+i);g.position.y=.006*cos(sway)})
p.rotation.set(.065*cos(sway),-.055*cos(sway),.103*cos(a)+.037*cos(sway))
})
for(let {hip,knee,f,s,i} of legs){
 let a=stride-i*.86+.11*sin(t+i)+s*.43+(f>0?0:2.48)
 let reach=sin(a)+.145*sin(2*a-.42),fold=(1-cos(a-.55+.31*f))*.5
 hip.rotation.z=f*.54+.72*reach;hip.rotation.x=.087*s*(1+.5*cos(a))
 knee.rotation.z=-f*(.13+1.02*fold*fold)+.13*sin(a-.25)
}
sleigh.rotation.set(.058*sin(t*1.23),.045*sin(t*.85),.049*sin(t*2)+.017*cos(stride-1))
sleigh.position.y=.14*sin(t*2.21)+.035*sin(stride-.8)
greet(t,elapsed%118,false,true)
reins(t)}

// Sample by triangle area so the density stays independent of the loft tessellation.
const groomMaterial=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91})
groomMaterial.onBeforeCompile=shader=>{
shader.uniforms.groomTime=clock
shader.vertexShader='attribute float tip;uniform float groomTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
transformed.x-=tip*.006*(.7+sin(position.y*24.+groomTime*6.));
transformed.y+=tip*.006*sin(position.x*15.+groomTime*5.5+position.z*19.);`)
shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
outgoingLight+=diffuseColor.rgb*(.16+rim*vec3(.94,.71,.48));
#include <opaque_fragment>`)}
const coats=[]
function groom(root,beard=false){
const pos=[],norm=[],colors=[],tip=[]
root.updateWorldMatrix(true,true)
let inv=root.matrixWorld.clone().invert()
root.traverse(o=>{
if(!o.isMesh||!(beard?o.material===cream:o.material===fur||o.material===cream||root.userData.shin&&o.material===leather))return
if(o.parent!==root||!o.geometry.index)return
let mat=inv.clone().multiply(o.matrixWorld),geo=o.geometry,idx=geo.index.array,P=geo.attributes.position,N=geo.attributes.normal
let point=i=>V().fromBufferAttribute(P,i).applyMatrix4(mat),normal=i=>V().fromBufferAttribute(N,i).transformDirection(mat)
let pale=o.material===cream;if(!beard&&pale&&o.scale.x<.09)return
for(let i=0;i<idx.length;i+=3){
let a=idx[i],b=idx[i+1],c=idx[i+2],A=point(a),B=point(b),C=point(c),ab=B.clone().sub(A),ac=C.clone().sub(A)
let count=Math.floor(ab.clone().cross(ac).length()*(beard?3100:root.userData.leg?1550:3350)+R())
if(!count)continue
let na=normal(a),nb=normal(b),nc=normal(c)
for(let j=0;j<count;j++){
let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}
let p=A.clone().addScaledVector(ab,u).addScaledVector(ac,v),n=na.clone().multiplyScalar(1-u-v).addScaledVector(nb,u).addScaledVector(nc,v).normalize()
if(root.userData.shin&&p.y<-.46)continue;if(beard&&p.y>-.16&&p.y<.21)continue
let face=root.userData.shin||!beard&&p.x>1,fluff=(beard?.036:face?.015:pale?.096:root.userData.leg?.027:.046)*(.48+R()*.84)
let direction=root.userData.leg?V(-.1,-1,.11*sin(p.z*32)):beard?V(-.24,-1,.18*sin(p.y*38)):V(-.97,-.32-.24*sin(p.x*3)-.45*Number(pale),p.z*.32)
direction.addScaledVector(n,-direction.dot(n)).normalize().addScaledVector(n,.54+.34*R())
direction.x+=.25*(R()-.5);direction.y+=.37*(R()-.5)
let width=(face?.002:beard?.005:.0038)*(.5+R()),side=n.clone().cross(direction).normalize().multiplyScalar(width)
let base=p.clone().addScaledVector(n,-.002),end=p.clone().addScaledVector(direction,fluff)

let underside=T.MathUtils.smoothstep(-p.y,.12,.4),taper=root.userData.leg?1-T.MathUtils.smoothstep(-p.y,.18,.64):1
if(root.userData.shin)taper=.05;let tone=(.67+.38*R())*(.91+.09*sin(p.x*18+p.y*9))*(.7+.3*taper)
let color=root.userData.shin?[.107,.036,.017]:pale?[.76,.69,.59]:[.265+.18*underside,.079+.094*underside,.027+.039*underside]
for(let k=0;k<3;k++){
let q=k===2?end:base.clone().addScaledVector(side,k?1:-1)
pos.push(q.x,q.y,q.z);norm.push(n.x,n.y,n.z);tip.push(k===2?1:0)
let l=tone*(k===2?1.54:.72)*(pale?1:1.15-.26*sin(p.y*4)+.086*sin(p.x*29+p.y*17));colors.push(color[0]*l,color[1]*l,color[2]*l)}
}}})
let g=new T.BufferGeometry
for(let [key,data,size] of [['position',pos,3],['normal',norm,3],['color',colors,3],['tip',tip,1]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
let coat=mesh(g,groomMaterial,root);coat.castShadow=false;coats.push(coat)}
team.forEach(p=>groom(p));harts.forEach(({q})=>groom(q));for(let {hip,knee} of legs){hip.userData.leg=true;groom(hip);knee.userData.shin=knee.userData.leg=true;groom(knee)}
function weave(m,amount,repeat){
let pixels=new Uint8Array(256*256)
for(let i=0;i<pixels.length;i++){
let x=i%256,y=Math.floor(i/256)
pixels[i]=Math.min(255,Math.max(0,121+45*cos(PI*x/2)*sin(PI*y/4)+38*cos(PI*(x+y)/4)+70*(R()-.5)))}
let a=new T.DataTexture(pixels,256,256,T.RedFormat);a.wrapS=a.wrapT=T.RepeatWrapping;a.repeat.setScalar(repeat);a.generateMipmaps=true;a.minFilter=T.LinearMipMapLinearFilter;a.magFilter=T.LinearFilter;a.needsUpdate=true
m.bumpMap=a;m.bumpScale=amount}
weave(velvet,.016,2);weave(saddle,.011,1);weave(wine,.012,1.5);weave(cream,.008,1)
function finish(m,name,scale,strength){
for(let [key,suffix] of [['map','Diffuse'],['normalMap','nor_gl'],['roughnessMap','Rough']]){
let a=textureFile(name+suffix+'.jpg');a.wrapS=a.wrapT=T.RepeatWrapping;a.repeat.setScalar(scale);a.anisotropy=8
if(key=='map')a.colorSpace=T.SRGBColorSpace;m[key]=a}
m.normalScale.setScalar(strength);m.bumpMap=null}
finish(velvet,'velour_velvet',2.1,.72);velvet.color.setRGB(2.2,1.15,1.22)
finish(saddle,'brown_leather',1.7,.46);saddle.color.setRGB(1.8,1.55,1.33)
finish(glove,'brown_leather',1.2,.62);glove.color.setRGB(1.4,1.41,1.26)
finish(wine,'wool_boucle',1.2,.47);wine.color.setRGB(1.19,.21,.24)
finish(lacquer,'oak_wood_planks',.52,.38);lacquer.color.setRGB(2.07,.075,.105)
finish(wood,'oak_wood_planks',.39,.74);wood.color.setHex(0xae7760)
finish(road,'cobblestone_05',16,.91);road.roughness=.64

gold.metalness=.68;gold.roughness=.22;brass.metalness=.71;brass.roughness=.24
skin.roughness=.57;blush.roughness=.56;velvet.roughness=.87;teal.roughness=.46
// A filtered environment captured from the actual plaza. Skip the moving ensemble.
const capture=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType})
const probeCamera=new T.CubeCamera(.24,170,capture)
function capturePlaza(){
flight.visible=false;probeCamera.position.set(0,4,-3);probeCamera.update(renderer,scene);flight.visible=true
const pm=new T.PMREMGenerator(renderer)
scene.environment=pm.fromCubemap(capture.texture).texture;scene.environmentIntensity=.27
pm.dispose();capture.dispose()}

// Store incident window irradiance and one diffuse bounce from paving and snow.
function irradianceField(){
const W=80,H=40,D=144,S=.5,N=W*H*D,vox=new Float32Array(N),bounce=new Float32Array(N)
function splat(field,x,y,z,power,radius,nx,nz){
let X=(x+20)/S,Y=y/S,Z=(z+52)/S
for(let k=Math.max(0,Math.floor(Z-radius));k<=Math.min(D-1,Z+radius);k++)
for(let j=Math.max(0,Math.floor(Y-radius));j<=Math.min(H-1,Y+radius);j++)
for(let i=Math.max(0,Math.floor(X-radius));i<=Math.min(W-1,X+radius);i++){
let dx=i-X,dy=j-Y,dz=k-Z,r2=dx*dx+dy*dy+dz*dz
if(r2>=radius*radius)continue
let weight=nx==null?(dy+1)/Math.sqrt(1+r2):Math.max(0,dx*nx+dz*nz+2)/Math.sqrt(4+r2)
field[(k*H+j)*W+i]+=power*weight*(1-r2/(radius*radius))**2/(1+r2*.125)
}}
for(let [obj,v,a] of emitters){
let q=v.clone().applyMatrix4(obj.matrixWorld),n=V(0,0,1).transformDirection(obj.matrixWorld)
if(q.z>-47)splat(vox,q.x,q.y,q.z,a*.59,17,n.x,n.z)}
for(let x=0;x<W;x+=2)for(let z=0;z<D;z+=2){
let light=vox[z*W*H+x];if(light>.005)splat(bounce,x*S-20,0,z*S-52,light*(abs(x-40)>13?.22:.088),13)}
// Approximate a second diffuse transfer using facade strips as secondary emitters.
const secondary=new Float32Array(N)
for(let side of [-1,1])for(let z=8;z<D;z+=4)for(let y=1;y<18;y+=3){
let x=40+side*20,i=(z*H+y)*W+x
let reflected=.11*bounce[i]+.032*vox[i]
if(reflected>.001)splat(secondary,x*S-20,y*S,z*S-52,reflected,19,-side,0)}
let bytes=new Uint8Array(N*4)
for(let i=0;i<N;i++){bytes[i*4]=Math.min(255,vox[i]*95);bytes[i*4+1]=Math.min(255,bounce[i]*180);bytes[i*4+2]=Math.min(255,secondary[i]*215);bytes[i*4+3]=255}
let field=new T.Data3DTexture(bytes,W,H,D);field.minFilter=field.magFilter=T.LinearFilter;field.needsUpdate=true;return field}
const walkers=[]
const espresso=surface(0x291719),chestnut=surface(0x703720),walnut=surface(0x44251d),mustard=surface(0xf4a732),rust=surface(0xbc4820),lipTone=surface(0x943f33),rouge=surface(0xf18b71)
function citizen(i){
let p=group(),body=group(p,0,.8,0),coat=[berry,blue,teal,velvet,panel,wood][i%6],scarf=[ivory,gold,red,berry][i%4],complex=[skin,blush,surface(0xa95d3e),surface(0xe09161)][i%4]
const child=i%6===1||i%6===5,longHair=!child&&i%3!==0
const hair=[espresso,chestnut,espresso,walnut][i%4]
if(longHair){coat=i%2?teal:panel;scarf=i%2?mustard:ivory}
if(child){coat=i%2?rust:berry;scarf=panel}
let height=[.98,.76,1.04,.94,1.01,.69][i%6]
p.scale.setScalar(height)
let tailoring=group(body)
if(child){
for(let j=0;j<5;j++){let r=.24+.026*sin(j*.8);turned(tailoring,0,-.12+j*.123,0,[[0,-.064],[r*.94,-.064],[r,-.039],[r,.028],[r*.93,.067],[0,.068]],coat,24)}
rope(tailoring,[V(0,-.18,.25),V(0,.08,.272),V(0,.42,.239)],.012,brass)
}else{
turned(tailoring,0,0,0,[[0,-.31],[.319,-.29],[.328,-.245],[.292,-.109],[.222,.11],[.207,.2],[.223,.32],[.232,.377],[.175,.463],[.115,.49],[0,.49]],coat,32)
turned(tailoring,0,0,0,[[.224,.112],[.22,.162]],leather)
turned(tailoring,0,0,0,[[.326,-.272],[.33,-.26]],brass)
for(let s of [-1,1]){
rope(tailoring,[V(s*.16,.403,.138),V(s*.091,.286,.219),V(0,.162,.226)],.018,scarf)
rope(tailoring,[V(.137*s,.003,.227),V(.22*s,-.058,.169)],.014,brass)
for(let j=0;j<3;j++)rope(tailoring,[V(.113*s+j*.018*s,-.22,.298-j*.012),V(.134*s+j*.024*s,-.18+j*.015,.281-j*.015),V(.13*s+j*.028*s,-.15+j*.016,.262-j*.02)],.006,gold,6)}
for(let j=0;j<4;j++)sculpt(tailoring,0,.301-j*.119,.223+j*j*.006,.02,.02,.019,brass)}
let skull=group(body,0,.696,0)
skull.scale.setScalar(child?1.19:1.056)
let skullBase=group(skull)
turned(skullBase,0,0,0,[[0,-.195],[.071,-.181],[.133,-.142],[.177,-.077],[.188,-.013],[.191,.062],[.167,.151],[.117,.195],[.06,.214],[0,.218]],complex,32)
sculpt(skullBase,0,-.044,.181,.033,.026,.033,complex)
const eyelids=[]
for(let side of [-1,1]){
sculpt(skullBase,.177*side,-.035,0,.035,.057,.03,complex)
sculpt(skullBase,.109*side,-.065,.142,.045,.021,.01,rouge)
let eyeRoot=group(skull,.077*side,.004,.166);eyeRoot.rotation.y=side*.39;eyelids.push(eyeRoot)
sculpt(eyeRoot,0,0,0,.048,.052,.021,white)
sculpt(eyeRoot,-.004*side,0,.012,.038,.046,.021,walnut)
sculpt(eyeRoot,-.005*side,.001,.023,.029,.036,.013,pupil)
sculpt(eyeRoot,-.016,.019,.036,.009,.01,.005,hot)
rope(eyeRoot,[V(-.048,.003,.005),V(-.022,.045,.014),V(.011,.051,.014),V(.047,.012,.003)],.005,hair,9)
rope(skullBase,[V(.033*side,.071,.18),V(.076*side,.091,.167),V(.132*side,.072,.131)],.009,hair,10)
if(longHair)wheel(skullBase,.19*side,-.092,.047,.024,.006,brass)}
rope(skullBase,[V(-.074,-.089,.144),V(-.045,-.11,.157),V(0,-.119,.155),V(.043,-.106,.158),V(.074,-.084,.147)],.007,lipTone,14)
sculpt(skullBase,0,-.107,.154,.045,.009,.009,white)
sculpt(skullBase,0,.073,-.072,.208,.196,.178,hair)
for(let side of [-1,1])for(let j=0;j<4;j++){
let X=side*(.165+.014*j),Z=.045-j*.057,L=longHair?.39+.036*j:.099
loft(skullBase,[[.03*side,.216,Z,.049],[X*.86,.169,Z+.058,.071],[X,.058,Z,.057],[X-.016*side,-.063,Z,.041],[X+.019*side,-L*.66,Z+.017,.061],[X-.024*side,-L*.89,Z+.05,.042],[X+.026*side,-L,Z+.073,.004]],hair)}
for(let j=0;j<4;j++)loft(skullBase,[[.073,.202,.12,.037],[.014-j*.019,.181,.158,.05],[-.093-j*.017,.128,.147-j*.016,.038],[-.17,.062-j*.009,.106,.005]],hair)
if(!longHair){
turned(skullBase,0,.139,0,[[.203,-.016],[.211,.014],[.195,.098],[.121,.171],[0,.197]],scarf,28)
turned(skullBase,0,.116,0,[[.214,-.01],[.221,.012],[.219,.061],[.207,.07]],scarf,30)
for(let j=0;j<30;j++){let a=j*PI/15;rope(skullBase,[V(.216*cos(a),.122,.216*sin(a)),V(.216*cos(a),.179,.216*sin(a))],.006,scarf,2)}
sculpt(skullBase,0,.335,0,.058,.064,.058,ivory)}
turned(tailoring,0,.46,0,[[.175,-.063],[.221,-.024],[.222,.024],[.175,.087],[.13,.088]],scarf,24)
loft(tailoring,[[.092,.476,.162,.061],[.117,.293,.213,.064],[.104,.049,.252,.064]],scarf)
for(let j=0;j<6;j++)rope(tailoring,[V(.062+j*.016,.064,.25),V(.054+j*.018,.003,.269)],.006,scarf,3)
skull.userData.lids=eyelids
for(let obj of [tailoring,skullBase,...eyelids]){obj.updateWorldMatrix(true,true);bake(obj)}

let joints=[]
for(let s of [-1,1]){
let hip=group(p,.106*s,.775,0),knee=group(hip,0,-.363,0),arm=group(body,.218*s,.368,0)
loft(hip,[[0,.029,0,.096],[0,-.191,0,.091],[0,-.381,0,.073]],dark)
loft(knee,[[0,.051,0,.074],[0,-.241,0,.071],[0,-.327,0,.069]],leather)
sculpt(knee,0,-.338,.058,.084,.077,.145,leather)
loft(arm,[[0,.063,0,.081],[s*.041,-.169,0,.09],[s*.054,-.398,.1,.07]],coat)
sculpt(arm,s*.058,-.443,.117,.067,.094,.078,glove)
joints.push({s,hip,knee,arm})}
p.traverse(o=>{if(o.isMesh)o.castShadow=o.parent===body||o.parent===skull})
let shadow=mesh(new T.CircleGeometry(.38,28),new T.MeshBasicMaterial({color:0x160f25,transparent:true,opacity:.39,depthWrite:false}),p,0,.015,0);shadow.rotation.x=-PI/2
walkers.push({p,body,skull,joints,height,i})}
for(let i=0;i<14;i++)citizen(i)
const hosts=[]
for(let side of [-1,1]){
citizen(side<0?7:4);let host=walkers.pop()
host.p.scale.setScalar(1.14);host.p.position.set(side*17.03,.48,side<0?4.85:7.39);host.p.rotation.y=-side*PI/2
hosts.push(host)}

function life(t){
for(let {skull,i} of [...walkers,...hosts]){
let a=(t+i*.726)%4.2
for(let lid of skull.userData.lids)lid.scale.y=1-.961*Math.exp(-(((a-1.8)/.066)**2))}
for(let {p,body,skull,joints,height,i} of walkers){
let s=i%2?1:-1,z0=(t*.91+Math.floor(i/2)*6.6+(s>0?2:0))%46,dir=i%4<2?1:-1
let z=dir>0?z0-27:19-z0
let path=s>0? (dir>0?3.22:4.84)-7.02*T.MathUtils.smoothstep(-z,.2,5.95):dir>0?-6.14:-4.96

let angle=s>0&&z< -.2&&z> -5.95?Math.atan(1.9*sin(PI*(-z-.2)/5.75)):0
let a=t*4.64/height+i
p.position.set(path+.09*sin(z*.58+i),0,z);p.visible=Math.hypot(p.position.x-camera.position.x,z-camera.position.z)>.79
p.rotation.y=(dir>0?0:PI)+angle
body.position.y=.805+.023*cos(2*a);body.rotation.y=.095*sin(a);skull.rotation.y=.37*sin(.59*t+i);skull.rotation.x=.065*cos(t+i)
for(let {s,hip,knee,arm} of joints){hip.rotation.x=.413*s*sin(a)-.105;knee.rotation.x=.14+.47*Math.max(0,s*cos(a));arm.rotation.x=-.37*s*sin(a)}
}
hosts.forEach(({body,joints,skull},i)=>{
body.rotation.y=.12*sin(t*.84+i);skull.rotation.x=.08*sin(t*2+i);skull.rotation.y=.22*cos(t*.71+i)
joints[0].arm.rotation.x=-1.16+.15*cos(t*1.68)
joints[1].arm.rotation.x=-2.15-.37*sin(t*2.38);joints[1].arm.rotation.z=.81+.32*cos(t*3.6)})
for(let m of trains){m.position.set(15.741,1.503,6.65+.77*sin(t*.82));m.rotation.y=-PI/2}
shopLights.forEach((l,i)=>l.intensity=22+1.2*cos(3*t+i))}

const grid=irradianceField()
function indirect(m){
let old=m.onBeforeCompile,key=m.customProgramCacheKey()
m.customProgramCacheKey=()=>key+'bounce2'
m.onBeforeCompile=(shader,r)=>{
old.call(m,shader,r)
shader.uniforms.holidayProbe={value:grid}
shader.vertexShader='varying vec3 worldP;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n worldP=(modelMatrix*vec4(transformed,1.)).xyz;')
shader.fragmentShader='varying vec3 worldP;uniform highp sampler3D holidayProbe;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
vec3 probe=(worldP+vec3(20.25,.25,52.25))/vec3(40.,20.,72.);
vec3 e=texture(holidayProbe,clamp(probe,0.,1.)).rgb;
vec3 worldN=inverseTransformDirection(normal,viewMatrix);
float occlusion=.74+.26*smoothstep(0.,1.6,worldP.y);
outgoingLight*=occlusion;
outgoingLight+=diffuseColor.rgb*(vec3(1.0,.37,.09)*e.r*1.27+vec3(.86,.46,.18)*e.b+vec3(1.,.56,.27)*e.g*(.73-.46*worldN.y))*smoothstep(-52.,-48.,worldP.z);
#include <opaque_fragment>`)
}}
let materials=new Set()
scene.traverse(o=>{if(o.material?.isMeshStandardMaterial)materials.add(o.material)})
materials.forEach(indirect)
await Promise.all([...decoded.values()].map(a=>a.ready))
for(let m of materials)for(let a of [m.map,m.normalMap,m.roughnessMap])if(a?.image)a.needsUpdate=true
capturePlaza()

const rt=new T.WebGLRenderTarget(1920,1080,{type:T.HalfFloatType,samples:2,depthTexture:new T.DepthTexture(1920,1080)})
const pass=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
const volume=new T.ShaderMaterial({uniforms:{rgb:{value:rt.texture},depth:{value:rt.depthTexture},inv:{value:camera.projectionMatrixInverse},world:{value:camera.matrixWorld},time:clock,flash:{value:0}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`
varying vec2 v;uniform sampler2D rgb,depth;uniform mat4 inv,world;uniform float time,flash;
float scatter(vec3 offset,vec3 ray,float end,float width){
float z=dot(offset,ray);float d2=max(0.,dot(offset,offset)-z*z);
float a=inversesqrt(width*width+d2);
return a*(atan((end-z)*a)+atan(z*a))*exp(-d2*.095);}
void main(){
float d=texture2D(depth,v).r;vec4 p=inv*vec4(v*2.-1.,d*2.-1.,1.);
vec3 point=p.xyz/p.w;float end=length(point);vec3 ray=mat3(world)*normalize(point),eye=world[3].xyz;
vec3 col=texture2D(rgb,v).rgb;float light=0.;
for(int j=0;j<3;j++)for(int i=0;i<2;i++){
vec3 lamp=vec3(i==0?-6.92:6.92,4.1,5.-float(j)*10.);
light+=scatter(lamp-eye,ray,end,.64)*.072;}
light+=scatter(vec3(3.6,12.63,-10.)-eye,ray,end,.53)*(.18+flash*.28+.025*sin(time*2.));
col+=light*vec3(1.,.47,.11);

// Short screen-space contact shadows and scattered highlights.
vec2 px=1./vec2(textureSize(rgb,0));
vec3 halo=vec3(0.);float occ=0.;
for(int j=0;j<12;j++){
float a=float(j)*2.399963;
vec2 dir=vec2(sin(a),cos(a))*px;
float z=texture2D(depth,v+dir*(2.+float(j)*.76)).r;
float dz=(d-z)*point.z*point.z/.15;
occ+=smoothstep(.035,.21,dz)*(1.-smoothstep(.31,1.8,dz));
vec3 lightSample=texture2D(rgb,v+dir*(2.+float(j)*1.42)).rgb;
halo+=min(lightSample,vec3(1.6))*smoothstep(.64,.98,lightSample.r);
}
col=col*(1.-occ*.043)+halo*.014;
col*=1.09-.89*dot(v-.5,v-.5);

col=pow(max(col,vec3(0.)),vec3(1.045,1.065,1.025));
// Shoulder keeps warm highlights from clipping to hard white.
vec3 high=max(col-.58,0.);
col=min(col,vec3(.58))+.42*(1.-exp(-high/.42));
gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`})
mesh(new T.PlaneGeometry(2,2),volume,pass)
function draw(){
if(rt.width!==canvas.width||rt.height!==canvas.height)rt.setSize(canvas.width,canvas.height)
renderer.setRenderTarget(rt);renderer.render(scene,camera);let n=renderer.info.render.triangles
renderer.setRenderTarget(null);renderer.render(pass,ortho);return n}
let fireworks=[]
for(let i=0;i<7;i++){
let a=[],g=new T.BufferGeometry()
for(let j=0;j<400;j++){let v=V().randomDirection().multiplyScalar(4+R()*6);a.push(...v.toArray())}
g.setAttribute('position',new T.Float32BufferAttribute(a,3))
let m=new T.PointsMaterial({size:.24,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:[0xffbe35,0xff243d,0x45eeff][i%3]})
let f=new T.Points(g,m);scene.add(f);fireworks.push(f)}
function party(now){
let age=celebrate?(now-celebrate)/1000:99
let flash=age<20?sin(age*PI/20):0;volume.uniforms.flash.value=flash
fireworks.forEach((f,i)=>{f.visible=age<20;if(!f.visible)return
let u=(age+i*.51)%3.57;f.position.set(i*9-26,18+6*sin(i*4)-u*u*1.65,-34);f.scale.setScalar(1-Math.exp(-1.6*u));f.material.opacity=Math.exp(-u*.85)})
return flash}

// Camera tracks in world coordinates. Both thresholds are at x = ±10.8, z = 6.1.
const tourKeys=[
[0,-1.9,4.35,17.9,-1,9.5,-12],[6,1.6,3.35,14,0,7,-11],[12,0,6,16,0,10,-14],
[18,-1,17,19,0,18,-28],[23,0,20.4,16,0,20.6,-24],[25,0,20.68,12.5,0,21.6,-24],[28,0,20.4,16,0,20.6,-24],[34,1,12,18,0,11,-16],
[40,0,2.35,13,-2,3.3,-6],[45,-3.4,1.78,8.2,-10.8,2.36,5.4],[49,-7.68,1.92,6.1,-15,2.15,6.1],
[52,-10.8,2.02,6.1,-16,2.01,6.1],[56,-13.31,1.98,6.12,-16.2,1.73,6.37],[59,-13.74,1.94,6.48,-13.9,1.59,8.95],
[62,-13.38,2.05,6.6,-9.1,1.94,6.1],[65,-10.8,2.05,6.1,-1,2.1,6.1],[69,-5.3,1.91,6.1,9.5,2.32,6.1],
[74,2.6,1.75,6.1,11,2.44,6.1],[78,7.94,1.95,6.1,14,2.1,6.1],[81,10.8,2.04,6.1,16,1.96,6.1],
[85,13.33,1.91,6.19,16,1.64,6.34],[88,13.46,2.11,6.21,15.74,1.89,6.36],
[91,13.55,1.93,6.36,13.8,1.51,8.61],[94,13.22,2,6.39,8,2.2,6.1],[97,10.8,2.02,6.1,2,2.17,6.1],
[101,6.2,1.97,6.1,-3,2.37,4.1],[106,.67,2.44,8,-1.32,4.43,-9],[113,-2.9,4.02,15.65,-1.5,8.6,-11],[118,-1.9,4.35,17.9,-1,9.5,-12]]
function pose(time){
let r=time%118,i=0;while(r>tourKeys[i+1][0])i++
let a=tourKeys[i],b=tourKeys[i+1],prev=tourKeys[i-1]||a,next=tourKeys[i+2]||b
let u=(r-a[0])/(b[0]-a[0]),u2=u*u,u3=u2*u
let val=k=>a[k]*(1-3*u2+2*u3)+b[k]*(3*u2-2*u3)+(b[k]-prev[k])*.5*(u3-2*u2+u)+(next[k]-a[k])*.5*(u3-u2)
camera.position.set(val(1),val(2),val(3));camera.lookAt(val(4),val(5),val(6))}
const stops=[0,21,43,54,72,85,-12]
window.addEventListener('hashchange',()=>{let u=Number(location.hash.slice(1));if(u>=0&&u<118){elapsed=u;cam.checked=true}})

$('#visit').onchange=ev=>{follow=+ev.target.value===1;elapsed=follow?32:stops[+ev.target.value];cam.checked=true;$('aside').hidden=true;ev.target.value=''}
function direct(t,flash){
if(follow&&elapsed>=43)elapsed-=20;let stage=elapsed%118;canvas.dataset.stage=stage.toFixed(3)
if(flash){camera.position.set(-1,6+flash*8,17);camera.lookAt(-1,9+flash*6,-14)}
else if(stage>=0)pose(elapsed)
greet(t,stage,flash)
sky.position.copy(camera.position)
let near=follow||stage>=15&&stage<35,far=stage>=0&&stage<15
flight.visible=near||far
if(follow&&!flash){
let a=(stage-23)*PI/10,k=(1-cos(a))*.5,d=k*k*(3-2*k)
flight.position.set(21*sin(a),20.3+1.1*sin(a*2),-9+21*cos(a))
flight.rotation.set(.087+.036*sin(a),a,.095*cos(a*2),'YXZ')

camera.position.copy(flight.localToWorld(V(2.18+6.5*d,1.48+1.6*d+.58*sin(a),3.24+7.8*d)))

let close=1-T.MathUtils.smoothstep(Math.abs(stage-33),1.7,4.65)
let leader=team[3].position.clone().add(V(1,.91,0))
camera.position.lerp(flight.localToWorld(leader.clone().add(V(1.4+.38*sin(a),.53,2.57))),close)
camera.lookAt(flight.localToWorld(V(.02+7.1*d,1.02-.74*d,0).lerp(leader.add(V(0,.22,0)),close)))
}else if(near){
let phase=(stage-25)/8
let x=phase*48-.072*48*Math.tanh(phase*10)*Math.exp(-((phase/.39)**2))
flight.position.set(x,20.05+.24*sin(stage*1.4),6.12)
flight.rotation.set(0,-.052,.036*cos(stage*1.3))
}else{flight.position.set(-51+stage*7.5,20.7+.68*sin(t*.55),-25);flight.rotation.set(0,0,.065*cos(t*.55))}
coats.forEach(m=>m.visible=near)
let shop=follow||stage<0||(stage>41&&stage<105)||(stage>17&&stage<31)&&!flash
$('header').classList.toggle('small',shop)
life(t)
}


const grip=V();const greet=await (async()=>{
const {sin,cos,PI,abs,pow,sqrt,exp,min,max}=Math,tau=PI*2,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=n=>new T.Color(n),G=(x,w)=>exp(-x*x/(w*w)),smooth=T.MathUtils.smoothstep
let seed=179,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

const add=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o},group=(p,...v)=>add(p,new T.Group,...v)
const model=group(scene),chest=group(model),head=group(chest),cloth=(color,r=.76,metalness=0)=>new T.MeshStandardMaterial({color,roughness:r,metalness}),basic=color=>new T.MeshBasicMaterial({color})
let loader=new T.TextureLoader
async function textile(name,color,s){
let m=new T.MeshPhysicalMaterial({color,roughness:.84,sheen:.34,sheenColor:0x8b3e28})
await Promise.all(['Diffuse','nor_gl','Rough'].map(async(k,i)=>{let a=await loader.loadAsync(name+k+'.jpg');a.wrapS=a.wrapT=T.RepeatWrapping;a.repeat.set(s,s*.65);a.anisotropy=8;if(!i)a.colorSpace=T.SRGBColorSpace;m[['map','normalMap','roughnessMap'][i]]=a}));return m}
const [velvet,hide]=await Promise.all([textile('velour_velvet',0xffc7af,3),textile('brown_leather',0xb28a70,2)])
velvet.color.multiplyScalar(1.45)
const gold=cloth(0xe1a34d,.29,.58),trim=cloth(0xffde9d,.54,.28),hair=cloth(0xf6e5d4),white=cloth(0xfff8ed),shad=cloth(0xad7953),mouth=cloth(0x50141a),lip=cloth(0xd36b59),dark=cloth(0x241519),pupil=cloth(0x170d0a,.19),catchlight=basic(0xfffbea),iris=cloth(0x774324,.31),browSkin=cloth(0xb9513b),scarlet=cloth(0x75081a),pants=cloth(0x510f1d),sole=cloth(0x21151a)
let dermis=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.58,sheen:.14,sheenColor:0xff9a71})
function object(p,g,m){let o=add(p,new T.Mesh(g,m));o.castShadow=o.receiveShadow=true;return o}
function grid(p,m,w,h,f,flip=false,wrap=false){
let a=[],c=[],uv=[],ix=[]
for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
let u=i/w,v=j/h,b=f(u,v);a.push(...b.slice(0,3));if(b.length>3)c.push(...b.slice(3));uv.push(u,v)
if(i&&j){let l=j*(w+1)+i,k=l-w-1;ix.push(...(flip?[k-1,l-1,l,k-1,l,k]:[k-1,k,l,k-1,l,l-1]))}}
let g=new T.BufferGeometry;g.setIndex(ix)
for(let [n,data,d] of [['position',a,3],['uv',uv,2],['color',c,3]])if(data.length)g.setAttribute(n,new T.Float32BufferAttribute(data,d))
g.computeVertexNormals()
if(wrap){let n=g.attributes.normal;for(let j=0;j<=h;j++){let i=j*(w+1),b=V().fromBufferAttribute(n,i).add(V().fromBufferAttribute(n,i+w)).normalize();for(let k of [i,i+w])n.setXYZ(k,b.x,b.y,b.z)}}
return object(p,g,m)}
function interp(rows,t){let n=rows.length-1,x=t*n,i=min(n-1,Math.floor(x)),f=x-i
return rows[i].map((v,k)=>{let a=rows[max(0,i-1)][k],b=rows[i+1][k],d=rows[min(i+2,n)][k];return v+.5*f*(b-a+f*(2*a-5*v+4*b-d+f*(3*(v-b)+d-a)))})}
function form(p,m,rows,detail=(x,y,z)=>[x,y,z],w=64,h=44){
rows=rows.map(([y,w,d,x=0,z=0])=>[y,w,d,x,z]);return grid(p,m,w,h,(u,v)=>{let [y,rx,rz,dx=0,dz=0]=interp(rows,v),a=tau*(u-.5);return detail(dx+rx*sin(a),y,dz+rz*cos(a),a,v)},false,true)}
function oval(p,m,x,y,z,w,h,d){
return form(p,m,[[-1,.001],[-.86,.53],[-.52,.86],[0,1],[.52,.86],[.86,.53],[1,.001]].map(([v,r])=>[y+h*v,w*r,d*r,x,z]),undefined,32,22)}
function stroke(p,m,pts,r,n=18){let path=new T.CatmullRomCurve3(pts.map(v=>V(...v)));return object(p,new T.TubeGeometry(path,n,r,8),m)}
function strand(p,m,rows,depth=.7,w=14,h=24,groove=0){
return grid(p,m,w,h,(u,v)=>{let [x,y,z,r]=interp(rows,v),[a,b]=interp(rows,min(1,v+.002)),[d,e]=interp(rows,max(0,v-.002)),angle=Math.atan2(b-e,a-d),A=u*tau;r*=1+groove*cos(A*7+v*2.3);return [x-sin(angle)*cos(A)*r,y+cos(angle)*cos(A)*r,z+depth*sin(A)*r]},false,true)}
// Facial relief is sculpted into the head surface. The smile target lifts the malar fat pads.
let target=[]
const skull=form(head,dermis,[[-.8,.01,.01],[-.73,.36,.42],[-.56,.598,.585],[-.33,.78,.681],[-.093,.906,.73],[.15,.837,.717],[.395,.789,.706],[.642,.712,.62],[.815,.54,.48],[.915,.24,.2],[.94,.003,.004]],(x,y,z,a)=>{
let q=abs(x),f=smooth(cos(a),.07,.74),cheek=G(q-.499,.254)*G(y+.116,.199)*f,eye=G(q-.325,.191)*G(y-.109,.123)*f
let nose=exp(-1*((x/.207)**2+(y+.052)**2/.022)**1.55)*f,bridge=G(x,.105)*G(y-.113,.236)*f,wing=G(q-.163,.064)*G(y+.095,.085)*f
let groove=G(q-.295+y*.46,.019)*G(y+.177,.121)*f,fold=G(y+.04+.112*(q-.34)**2,.018)*G(q-.38,.14)*f
z+=cheek*.221-eye*.074+.304*nose+.099*bridge+.049*wing-.028*groove-.005*fold+f*.066*G(q-.29,.179)*G(y-.298,.081)
z+=f*G(x,.37)*G(y+.305,.127)*.093
let pink=.72*cheek+.702*nose+.39*wing,shade=1-.28*eye-.24*groove-.17*fold-.19*G(y-.5,.11)*f
let noise=.984+.026*rand()
target.push(x+.025*Math.sign(x)*cheek,y+.068*cheek,z+.052*cheek)
return [x,y,z,.94*noise*shade,(.493-.342*pink)*shade*noise,(.308-.175*pink)*noise*shade]},192,136)
skull.geometry.morphAttributes.position=[new T.Float32BufferAttribute(target,3)];skull.updateMorphTargets()
let skin=cloth(0xe79169),blush=cloth(0xe67d5a),lids=[],brows=[],moustaches=[]
for(let s of [-1,1]){
oval(head,blush,s*.848,-.036,.011,.153,.241,.135)
oval(head,browSkin,s*.89,-.031,.121,.081,.146,.025)
oval(head,skin,s*.876,-.088,.148,.035,.087,.024)
let frame=group(head,s*.323,.123,.633);frame.rotation.y=s*.31
let blink=group(frame);lids.push(blink)
grid(blink,white,44,22,(u,v)=>{let x=u*2-1,f=pow(max(0,1-x*x),.67);return [x*.173,(v-.46)*.259*f+s*x*.012+.015*x*x,.045+f*(.091-.036*(2*v-1)**2)]})
let gaze=group(blink,-s*.018,.009,.133)
oval(gaze,iris,0,0,0,.112,.123,.029)
oval(gaze,pupil,0,.004,.016,.076,.086,.021)
oval(gaze,catchlight,-.035,.049,.035,.024,.027,.007)
oval(gaze,white,.032,-.028,.034,.009,.008,.004)
for(let top of [1,-1]){
let path=[]
for(let j=0;j<=12;j++){let x=j/6-1,f=pow(max(0,1-x*x),.67);path.push([x*.168,top*(top>0?.138:.108)*f+s*x*.009,.046+.056*f,.004+.021*f])}
strand(blink,top>0?browSkin:blush,path,.88)
if(top>0)stroke(blink,dark,path.map(([x,y,z])=>[x,y-.012,z+.016]),.009)}
for(let i=0;i<0;i++)strand(head,browSkin,[[s*.512,.087-i*.034,.588,.002],[s*.59,.1-i*.052,.556,.006],[s*.669,.129-i*.076,.465,.001]])
let arch=group(head);brows.push(arch)
strand(arch,hair,[[s*.108,.298,.754,.021],[s*.18,.348,.765,.056],[s*.313,.393,.731,.06],[s*.488,.365,.647,.049],[s*.607,.282,.537,.003]],.76,32,32,.085)
oval(head,lip,s*.133,-.129,.931,.047,.019,.022)
}
let jaw=group(head,0,-.293,.81)
function grin(m,y1,y2,z){
return grid(jaw,m,60,14,(u,v)=>{let x=2*u-1,d=1-x*x;return [x*.409,.135*x*x+d*(y1+(y2-y1)*v),z-.091*x*x+.025*d*sin(v*PI)]})}
grin(mouth,-.15,.067,.021);grin(white,-.016,.059,.054);grin(lip,-.132,-.099,.051)
const hairLines=[],threadColors=[]
function curl(p,rows,width=.85){
strand(p,hair,rows,width,36,32,.039)
if(p!==head)return
for(let j=0;j<49;j++){let a=rand()*PI,offset=rand()*.22-.11,prev,shade=rand()
for(let k=0;k<=21;k++){let t=k/21,[x,y,z,r]=interp(rows,t),[xx,yy]=interp(rows,min(t+.004,1)),[X,Y]=interp(rows,max(0,t-.004)),d=Math.atan2(yy-Y,xx-X),A=a+.21*sin(t*5+j)+offset
r*=1.052+.043*sin(A*7+2.3*t)+.07*rand()
let v=[x-sin(d)*cos(A)*r,y+cos(d)*cos(A)*r,z+width*sin(A)*r+.009]
if(prev){hairLines.push(...prev,...v);for(let q=0;q<2;q++)threadColors.push(.62+.38*shade,.44+.55*shade,.31+.54*shade)}prev=v}}}
for(let s of [-1,1]){
for(let i=0;i<7;i++){let f=i/6,x=s*(.69+.13*f),z=.36-.12*i
curl(head,[[x*.74,.64,z,.061],[x,.407,z,.145],[x+s*.062,.207,z-.02,.153],[x,.008,z+.072,.099],[x+s*.043,-.123,z+.15,.121],[x+s*.105,-.232,z+.165,.008]])}
}
const beard=group(head)
const fibresMat=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.68,depthWrite:false})
function comb(parent,bundles){
const pp=[],cc=[]
for(let [rows,width,density] of bundles){
strand(parent,hair,rows,width,38,42,.021)
for(let j=0;j<density;j++){
let a=PI*(rand()*.96+.02),phase=rand()*tau,value=.63+.36*rand(),drift=rand()*.27-.135
let prev=null,last=null,start=.013*rand(),end=.92+.079*rand()
for(let k=0;k<=29;k++){
let t=start+(end-start)*k/29,[x,y,z,r]=interp(rows,t),[xx,yy]=interp(rows,min(1,t+.001)),[X,Y]=interp(rows,max(0,t-.001))
let d=Math.atan2(yy-Y,xx-X),u=a+drift*t+.037*sin(t*11+phase),f=cos(u),g=sin(u)
let radius=r*(1.081+.036*cos(u*7+t*2.3)+.058*sin(phase)+.025*sin(t*13+phase))
let here=[x-sin(d)*f*radius,y+cos(d)*f*radius,z+width*g*radius+.006]
let bright=value*(.39+.63*g)*(.73+.24*sin(t*PI)+.055*cos(u*14+t*5))*(.815+.185*cos(d+1.6))
let color=[bright,bright*.826,bright*.654]
if(prev){pp.push(...prev,...here);cc.push(...last,...color)}
prev=here;last=color}}}
let geo=new T.BufferGeometry
geo.setAttribute('position',new T.Float32BufferAttribute(pp,3));geo.setAttribute('color',new T.Float32BufferAttribute(cc,3))
add(parent,new T.LineSegments(geo,fibresMat))}
const locks=[]
form(beard,hair,[[-1.57,.01,.02,.034,.793],[-1.48,.284,.175,.044,.842],[-1.23,.54,.282,.045,.754],[-.906,.798,.349,.017,.593],[-.677,.9,.346,0,.51],[-.497,.841,.314,0,.459],[-.364,.782,.229,0,.386],[-.189,.646,.136,0,.235]],(x,y,z,a)=>[x+.036*sin(y*11+a),y+.1*abs(x),z+.024*sin(a*15+y*4)])
for(let s of [-1,1]){
for(let i=0;i<8;i++){
let f=i/7,x=s*(.054+f*.664),z=.83-.43*f*f,bot=-1.64+.78*f*f+.083*sin(2.68*i+s),wave=.105*cos(i*1.42+s)
locks.push([[[x,-.458+.275*f,z-.137,.075],[x+s*.12,-.579+.195*f,z,.162],[x+s*.122+wave,-.844+.23*f,z+.069,.169],[x*.98-wave,bot*.82,z+.153,.128],[x*.86+wave*.3,bot*.96,z+.194,.081],[x*.7+wave,bot,z+.174,.002]],.86,129])}
for(let i=0;i<6;i++){
let f=i/5,y=-.443+.268*f,x=s*(.052+.577*f),z=.887-.318*f*f,w=.026*sin(i*2.56+s)
locks.push([[[x,y,z-.109,.025],[x+s*.095,y-.135,z+.048,.115],[x+s*.213,y-.255+w,z+.119,.142],[x+s*.205,y-.468+w,z+.158,.123],[x+s*.065,y-.61+2*w,z+.197,.087],[x+s*.042,y-.745+w,z+.207,.054],[x+s*.132,y-.797,z+.194,.003]],.78,153])}
for(let j=0;j<4;j++){
let x=s*(.675-.091*j),z=.265-.063*j
locks.push([[[x,-.048,z,.065],[x*1.156,-.221,z+.055,.163],[x*1.25,-.521,z+.061,.178],[x*1.127,-.817,z+.21,.196],[x*.946,-1.048,z+.328,.112],[x*.72,-1.107,z+.446,.006]],.86,91])}
for(let j=0;j<6;j++){
let x=s*(.10+.125*j),h=-.71+.048*j+.024*sin(2*j),z=1.034-.019*j*j
let path=[[x-s*.092,h+.183,z-.096,.016],[x-s*.055,h+.032,z+.024,.086],[x+s*.057,h-.092,z+.072,.104],[x+s*.11,h-.257,z+.073,.097],[x+s*.039,h-.343,z+.074,.061],[x-s*.06,h-.323,z+.079,.037],[x-s*.075,h-.254,z+.068,.008]]
if(j%2)path.splice(-2,2,[x-s*.084,h-.455,z+.025,.013])
locks.push([path,.79,133])}
let must=group(head);moustaches.push(must)
comb(must,[[[[s*.001,-.146,1.051,.023],[s*.132,-.18,1.001,.073],[s*.274,-.191,.936,.079],[s*.431,-.162,.87,.061],[s*.554,-.119,.808,.034],[s*.614,-.074,.746,.015],[s*.623,-.04,.722,.003]],.94,253],
[[[s*.069,-.153,1.023,.012],[s*.191,-.212,.982,.044],[s*.348,-.203,.905,.041],[s*.458,-.165,.839,.023],[s*.567,-.119,.78,.002]],.81,119]])
}

locks.push([[[.06,-.502,.961,.015],[-.094,-.63,1.067,.096],[-.04,-.778,1.166,.124],[.119,-.926,1.203,.1],[.118,-1.102,1.21,.061],[.035,-1.18,1.217,.026],[-.039,-1.128,1.208,.002]],.77,170])
comb(beard,locks)
beard.traverse(o=>{
 if(!o.geometry)return
 let p=o.geometry.attributes.position
 for(let j=0;j<p.count;j++){
 let x=p.getX(j),y=p.getY(j),z=p.getZ(j),fall=Math.min(1,Math.max(0,(-y-.37)/1.17))
 p.setXYZ(j,x+fall*(.107*sin(6*y+1.8*x)+.056),y+fall*.043*sin(14*x+2*y),z+.021*fall*sin(x*13+5*y))
 }
 if(o.isMesh)o.geometry.computeVertexNormals()
})

const fibres=new T.BufferGeometry
fibres.setAttribute('position',new T.Float32BufferAttribute(hairLines,3));fibres.setAttribute('color',new T.Float32BufferAttribute(threadColors,3))
add(head,new T.LineSegments(fibres,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.49,depthWrite:false})))
const cap=grid(head,velvet,128,96,(u,v)=>{
let [x,y,r,d,theta]=interp([[0,.505,.814,.746,0],[-.018,.739,.803,.731,.081],[-.093,.93,.676,.618,.26],[-.308,1.101,.451,.497,.76],[-.567,1.16,.276,.328,1.51],[-.849,1.087,.197,.225,2.25],[-1.017,.864,.142,.176,2.81],[-1.086,.563,.073,.099,3.07]],v)
let A=u*tau,wave=1+.042*cos(9*A+v*2.3)+.022*sin(17*A-4*v)
return [x+r*sin(A)*cos(theta)*wave,y+r*sin(A)*sin(theta)*wave+.042*sin(A),d*cos(A)*wave+.085*v]},false,true)
function fleece(p,y,w,d,h,z=0,x=0,tilt=.0){
let o=form(p,hair,[[-1,.91],[-.84,1.012],[-.49,1.06],[.096,1.08],[.72,1.038],[.97,.921],[1,.856]].map(([b,r])=>[y+h*b,w*r,d*r,x,z]),(X,Y,Z,a,v)=>{let noise=.008*sin(31*a+v*7)+.005*cos(49*a-3*v)+.008*rand();return [X+noise*sin(a),Y+tilt*sin(a)+noise*.72,Z+noise*cos(a)]},170,26)
return o}
fleece(head,.612,.85,.79,.147,0,0,.068)
const pom=group(head,-1.102,.471,.084)
for(let j=0;j<42;j++){let a=rand()*tau,b=rand()*PI;oval(pom,hair,.151*cos(a)*sin(b),.154*cos(b),.15*sin(a)*sin(b),.101,.102,.092)}
let torso=form(chest,velvet,[[-3.91,.83,.72],[-3.82,1.19,.99],[-3.51,1.275,1.09],[-3.152,1.174,1.11],[-2.94,1.103,1.087],[-2.66,1.19,1.18],[-2.31,1.251,1.218],[-1.94,1.197,1.12],[-1.52,1.072,.899],[-1.13,1.021,.704],[-.872,.874,.577],[-.696,.511,.428],[-.61,.05,.051]],(x,y,z,a,v)=>{let fold=.023*sin(14*a+y*1.92)+.018*cos(22*a-2*y);return [x+fold*sin(a),y+.031*sin(4*a),z+.116+fold*cos(a)]},120,88)
fleece(chest,-3.825,1.251,1.064,.165,.119)
form(chest,hide,[[-3.169,1.188,1.145],[-3.11,1.183,1.138],[-2.922,1.166,1.136],[-2.843,1.191,1.148]].map(a=>[...a,0,.131]))
for(let j=0;j<22;j++){
let a=(j-10.5)*.095
for(let side of [-1,1]){let x=side*1.24*sin(a),z=.14+1.04*cos(a)
let m=group(chest,x,-3.56,z);m.rotation.y=a*side
stroke(m,gold,[[-.034,.017,.026],[0,.075,.038],[.012,.121,.041]],.011,6)
strand(m,trim,[[.008,.057,.042,.002],[.044,.092,.042,.021],[.067,.118,.042,.002]],.45,8,6)}}
let clasp=group(chest,0,-3,1.302)
for(let s of [-1,1]){
stroke(clasp,gold,[[-.212,.153*s,0],[0,.153*s,.013],[.212,.153*s,0]],.035)
stroke(clasp,gold,[[.216*s,-.159,0],[.221*s,0,0],[.216*s,.159,0]],.036)
for(let j=0;j<9;j++){let a=(j+.96)*.118
oval(chest,gold,s*1.177*sin(a),-3,.14+1.148*cos(a),.021,.021,.017)}
strand(chest,hair,[[s*.105,-1.01,.815,.092],[s*.104,-1.54,1.019,.127],[s*.093,-2.03,1.302,.12],[s*.111,-2.45,1.353,.121],[s*.105,-2.844,1.29,.112]],.52)
for(let j=0;j<6;j++){
let y=-1.6-j*.196,z=1.328-.29*pow((y+2.33)/.79,2)
stroke(chest,trim,[[s*.254,y,z],[s*.327,y+.09,z-.035],[s*.329,y+.161,z-.07]],.011)
for(let sign of [-1,1])strand(chest,gold,[[s*.306,y+.05,z-.02,.002],[s*(.306+.054*sign),y+.113,z-.059,.023],[s*(.304+.091*sign),y+.166,z-.096,.001]],.45,8,7)}
for(let j=0;j<6;j++){let a=.39+j*.121;oval(chest,hair,s*.79*sin(a),-.893-.18*sin(a*2),.129+.728*cos(a),.236,.201,.184)}
}
stroke(clasp,gold,[[.244,.01,.04],[.03,0,.04]],.028)
// Extract a continuous palm, thenar pad, finger webs and tapered digits from a smooth distance field.
function palmGeometry(){
const nx=82,ny=96,nz=44,step=.011,plane=nx*ny,field=new Float32Array(plane*nz)
let fingers=[
[[-.156,.316,.007,.064],[-.215,.48,.025,.056],[-.26,.593,.057,.049],[-.264,.636,.079,.046]],
[[-.061,.337,0,.069],[-.087,.536,.022,.064],[-.113,.666,.044,.054],[-.116,.737,.084,.05]],
[[.05,.338,0,.073],[.057,.553,.018,.066],[.061,.707,.044,.057],[.056,.787,.086,.05]],
[[.154,.327,.009,.068],[.194,.531,.017,.064],[.224,.655,.04,.056],[.22,.716,.082,.051]],
[[.095,.145,.04,.101],[.186,.233,.082,.088],[.291,.293,.123,.074],[.354,.369,.161,.063]]]
let bones=[]
for(let finger of fingers)for(let j=1;j<finger.length;j++){
let [x,y,z,r]=finger[j-1],[a,b,c,d]=finger[j];a-=x;b-=y;c-=z
bones.push([x,y,z,r,a,b,c,d-r,1/(a*a+b*b+c*c)])}
function join(a,b,w){let d=max(w-abs(a-b),0);return min(a,b)-d*d*.25/w}
function sample(x,y,z){
let a=(sqrt((x/.226)**2+((y-.269)/.224)**2+((z-.007)/.114)**2)-1)*.135
a=join(a,(sqrt(((x-.007)/.143)**2+((y-.041)/.169)**2+(z/.115)**2)-1)*.12,.048)
a=join(a,(sqrt(((x-.112)/.113)**2+((y-.214)/.161)**2+((z-.06)/.094)**2)-1)*.101,.043)
for(let j=0;j<bones.length;j++){
let [px,py,pz,r,u,v,w,dr,inv]=bones[j],X=x-px,Y=y-py,Z=z-pz
let t=max(0,min(1,(X*u+Y*v+Z*w)*inv))
let b=sqrt((X-u*t)**2+(Y-v*t)**2+(Z-w*t)**2)-r-dr*t
a=join(a,b,j>=12?.039:y<.44?.038:.009)}
if(z>.065&&y<.43)a+=.004*G(y-.329+x*.14,.009)+.0035*G(y-.235-x*.23,.009)+.003*G(x-.018-1.14*(y-.182)**2,.011)
return a}
function point(i){return V((i%nx-34)*step,(Math.floor(i/nx)%ny-14)*step,(Math.floor(i/plane)-18)*step)}
for(let i=0;i<field.length;i++){let v=point(i);field[i]=sample(v.x,v.y,v.z)}
let coords=[],indices=[],colors=[],cache=new Map()
function edge(i,j){
let key=min(i,j)*field.length+max(i,j);if(cache.has(key))return cache.get(key)
let t=field[i]/(field[i]-field[j]),p=point(i).lerp(point(j),t),id=coords.length/3
coords.push(p.x,-p.y,p.z)
let pink=.35*G(p.y-.38,.064)+.34*smooth(p.y,.53,.74)+.32*G(p.x-.32,.06)
colors.push(.93,.431-.26*pink,.241-.12*pink)
cache.set(key,id);return id}
function tri(a,b,c,dir){
let A=V().fromArray(coords,3*a),B=V().fromArray(coords,3*b),D=V().fromArray(coords,3*c)
if(B.sub(A).cross(D.sub(A)).dot(dir)>0)indices.push(a,b,c);else indices.push(a,c,b)}
const pattern=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]],offset=[0,1,nx,nx+1,plane,plane+1,plane+nx,plane+nx+1]
for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
let base=z*plane+y*nx+x;if(abs(field[base])>.026)continue
for(let tet of pattern){
let inside=[],outside=[]
for(let q of tet){let i=base+offset[q];(field[i]<0?inside:outside).push(i)}
if(!inside.length||!outside.length)continue
let dir=point(outside[0]).sub(point(inside[0]));dir.y*=-1
if(inside.length===3)[inside,outside]=[outside,inside]
let [a,b]=inside,[c,d,e]=outside
if(b===undefined)tri(edge(a,c),edge(a,d),edge(a,e),dir)
else{let i=edge(a,c),j=edge(a,d),k=edge(b,d),l=edge(b,c);tri(i,j,k,dir);tri(i,k,l,dir)}
}}
let geo=new T.BufferGeometry;geo.setIndex(indices);geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
return geo}
const palm=palmGeometry()

const limbs=[]
for(let s of [-1,1]){
let shoulder=group(chest,.896*s,-1.157,-.046)
let upper=form(shoulder,velvet,[[-1.026,.338,.31],[-.817,.409,.402],[-.445,.383,.421],[-.142,.396,.388],[.119,.344,.333],[.311,.166,.197],[.354,.018,.018]])
let elbow=group(shoulder,0,-.872,0)
form(elbow,velvet,[[-.873,.333,.33],[-.69,.355,.346],[-.273,.397,.401],[.014,.398,.394],[.207,.313,.293],[.316,.013,.014]])
fleece(elbow,-.814,.363,.349,.144);oval(elbow,hair,0,-.867,0,.337,.112,.326)
form(elbow,skin,[[-1.064,.159,.119],[-.912,.165,.127],[-.739,.169,.131]]);let hand=group(elbow,0,-.856,0)
let glove=object(hand,palm,dermis);glove.scale.set(s*1.21,1.155,1.07)
limbs.push({shoulder,elbow,hand,s})
let leg=group(model,s*.565,-3.715,.071);leg.rotation.y=s*.14
form(leg,pants,[[-.85,.337,.385],[-.721,.411,.414],[-.465,.364,.399],[-.152,.402,.432],[.117,.401,.403]])
form(leg,hide,[[-1.645,.34,.332],[-1.304,.321,.316],[-.944,.356,.377],[-.722,.397,.385]])
fleece(leg,-.782,.403,.398,.112);oval(leg,hair,0,-.77,0,.406,.119,.404)
form(leg,hide,[[-1.82,.43,.621,0,.241],[-1.763,.438,.645,0,.229],[-1.619,.402,.593,0,.201],[-1.532,.371,.441,0,.089],[-1.391,.318,.298]])
form(leg,sole,[[-1.932,.441,.636,0,.241],[-1.901,.449,.664,0,.237],[-1.811,.448,.67,0,.23]])
for(let j=0;j<5;j++)for(let d of [-1,1])stroke(leg,shad,[[d*.14,-1.451+j*.104,.329],[0,-1.413+j*.104,.35],[-d*.14,-1.372+j*.104,.339]],.014)}
// Flowing locks continue behind the ears and into the nape.
for(let j=0;j<19;j++){
let a=PI*(.49+j*.056),x=sin(a),z=cos(a),l=.49+.097*cos(j*2.4)
curl(head,[[x*.71,.594,z*.678,.067],[x*.829,.343,z*.738,.147],[x*.864+.031,.053,z*.762,.151],[x*.821,-.206,z*.738,.145],[x*.8-.035,-l+.06,z*.712,.111],[x*.842,-l-.031,z*.677,.012]])}
for(let s of [-1,1]){
for(let j=0;j<6;j++){
let x=s*(.734-.059*j),z=.332-.067*j,Y=-.787-.077*sin(j)
curl(head,[[x,-.071,z,.034],[x*1.074,-.274,z+.036,.131],[x*1.112,-.491,z+.112,.143],[x*1.03,Y,z+.133,.17],[x*.9,Y-.182,z+.184,.092],[x*.818,Y-.3,z+.25,.009]])}
let lens=group(head,.341*s,-.059,.915)
lens.rotation.y=s*.32;lens.rotation.x=-.12
let hoop=object(lens,new T.TorusGeometry(.204,.009,10,76),gold);hoop.scale.y=.758
stroke(head,gold,[[.54*s,-.025,.853],[.667*s,.084,.558],[.842*s,.091,.179],[.87*s,.042,.019]],.011)
stroke(head,trim,[[.153*s,-.014,.984],[.095*s,.015,1.041],[0,.026,1.065]],.01)
}

const fibreGroups=[]
function fuzz(root){
root.updateWorldMatrix(true,true)
const inverse=root.matrixWorld.clone().invert(),pos=[],rgb=[]
root.traverse(o=>{
if(!o.isMesh||o.material!==hair)return
let g=o.geometry,idx=g.index.array,M=inverse.clone().multiply(o.matrixWorld),P=g.attributes.position,N=g.attributes.normal
const vertex=i=>V().fromBufferAttribute(P,i).applyMatrix4(M)
for(let k=0;k<idx.length;k+=3){
let i=idx[k],j=idx[k+1],l=idx[k+2],A=vertex(i),D=vertex(j).sub(A),E=vertex(l).sub(A),area=D.clone().cross(E).length()
let num=Math.floor(area*880+rand())
if(!num)continue
let n=V().fromBufferAttribute(N,i).transformDirection(M)
for(let b=0;b<num;b++){
let u=rand(),v=rand();if(u+v>1){u=1-u;v=1-v}
let p=A.clone().addScaledVector(D,u).addScaledVector(E,v)
let len=.008+.018*rand(),tone=.62+rand()*.36
if(root===head&&p.z>.69&&abs(p.x)<.665&&p.y>-.42&&p.y<.4)continue;let end=p.clone().addScaledVector(n,len)
end.x+=(rand()-.5)*.033;end.z+=(rand()-.5)*.02;end.y-=.022*rand()
pos.push(p.x,p.y,p.z,end.x,end.y,end.z)
rgb.push(.48*tone,.351*tone,.222*tone,tone,tone*.94,tone*.821)
}}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
fibreGroups.push(add(root,new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.33,depthWrite:false}))))}
fuzz(head);fuzz(beard)
for(let {elbow} of limbs)fuzz(elbow)


model.scale.setScalar(.31)
model.position.set(.44,1.754,10.6)
const light=add(model,new T.PointLight(0xffd5ad,3,4),-2,2,4)
model.visible=false

const holding=limbs.find(l=>l.s===1).hand.children[0],curved=palm.clone(),points=curved.attributes.position
for(let i=0;i<points.count;i++){
 const x=points.getX(i),y=points.getY(i),z=points.getZ(i)
 if(-y<.34||x>.258)continue
 const r=.123,theta=(-y-.34)/r
 points.setXYZ(i,x,-.34-(r-z)*sin(theta),r-(r-z)*cos(theta))
}
curved.computeVertexNormals()
const legsB=model.children.filter(c=>c.position.y< -3)
return (t,stage,flash,riding=false)=>{
if(!riding&&stage>=0)return
if(riding&&stage<0)return
const parent=riding?sleigh:scene
if(model.parent!==parent)parent.add(model)
holding.geometry=riding?curved:palm;model.visible=riding||stage< -2.8&&!flash
model.scale.setScalar(riding?.446:.31)
if(riding)model.position.set(-.21,1.23,0)
else model.position.set(.44,1.754,10.6)
for(const leg of legsB)leg.visible=!riding
light.intensity=riding?1.52:3
if(!riding&&flash)return
let u=T.MathUtils.smoothstep(stage,-6,0),v=T.MathUtils.smoothstep(stage,-12,-4)
if(!riding){camera.position.set(.98-.81*v-2.07*u,1.57+.22*v+2.56*u,11.93+.65*v+5.32*u)
camera.lookAt(.09-.24*v-.85*u,1.89-.14*v+7.75*u+25*sin(PI*u)*u,10.6-22.6*u)
}if(!model.visible)return;let yaw=.23-.41*v,mode=4
let happy=.66+.21*sin(1.25*t)+.16*sin(3*t),blink=1-.985*G(t%4.71-3.96,.069)
model.rotation.y=riding?1.32:yaw
skull.morphTargetInfluences[0]=happy
for(let j=0;j<2;j++){
lids[j].scale.y=blink*(1-.263*happy);lids[j].position.y=.018*happy
brows[j].position.y=-.022+.024*sin(t*1.4+j*.76)
moustaches[j].position.y=-.014+.012*happy;moustaches[j].rotation.z=(j?1:-1)*(.097*happy)}
jaw.scale.y=.59+.369*happy;jaw.scale.x=.703+.091*happy;beard.position.y=-.035*happy;beard.rotation.z=.026*sin(t*1.8)
head.rotation.set(-.011+.041*cos(2*t),.057*sin(t*1.21),-.092+.048*sin(t*1.67))
pom.position.y=.471+.046*sin(t*2+.5);chest.position.y=.013*sin(2.21*t)
for(let {shoulder,elbow,hand,s} of limbs){
if(riding&&s===1){shoulder.rotation.set(-.82,0,.19);elbow.rotation.set(-.92+.075*sin(t*2),0,-.18);hand.rotation.set(.15,-1.2,0);continue}
let wave=mode===4&&s===-1

shoulder.rotation.z=s*(wave?1.56:.485);shoulder.rotation.x=wave?-.393:-.125
elbow.rotation.z=s*(wave?1.58+.201*sin(t*4.13):-.29)
elbow.rotation.x=wave?-.32:-.27;hand.rotation.z=s*(wave?.124*sin(t*4.13-.5):-.19);hand.rotation.y=wave?-.115:-s*1.38}
if(riding){
 head.rotation.y-=.63+.24*cos(t*.84)
 chest.rotation.x=.06+.036*sin(2*t-.3)
 beard.rotation.x=.055+.025*sin(t*5)
 beard.rotation.z+=.096+.025*sin(t*4.5)
 const fist=limbs.find(l=>l.s===1).hand
 flight.worldToLocal(fist.localToWorld(grip.set(0,-.42,.126)))
}else{chest.rotation.x=0;beard.rotation.x=0}

}
})()

// Upload the near-shot materials before starting the camera.
camera.position.set(-2,4.35,17.9);camera.lookAt(-1,9.5,-12)
flight.position.set(0,5,7)
sleigh.add(scene.children.find(o=>o.position.y===1.754&&o.isGroup) || new T.Group)
camera.position.set(2,6.5,10);camera.lookAt(0,6,7)
await renderer.compileAsync(scene,camera)
draw()
await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
let record=[];window.measure=()=>{let a=record.slice().sort((x,y)=>x-y),ms=a.reduce((x,y)=>x+y,0);return {frames:a.length,seconds:ms/1000,fps:1000*a.length/ms,p95:a[Math.floor(a.length*.95)],p99:a[Math.floor(a.length*.99)],over16:a.filter(v=>v>16.7).length}};let frames=[],start=performance.now(),prev=start,elapsed=32,follow=true
$('#status').hidden=true
function animate(now){
let date=new Date(),min=date.getMinutes()+date.getSeconds()/60;pendants[0].rotation.z=-min*PI/30;pendants[1].rotation.z=-(date.getHours()+min/60)*PI/6;let dt=now-prev;prev=now;if(cam.checked)elapsed+=Math.min(dt,50)*.001
let flash=party(now);let t=clock.value=(now-start)*.001,b=elapsed*.125
ride(t);direct(t,flash);lights.forEach((l,i)=>l.intensity=44+5*sin(t*3+i))
screenHeight.value=canvas.height;let triangles=draw()
if(t>3&&record.length<30000)record.push(dt);if(t>2)frames.push(dt);if(frames.length>600)frames.shift()
if((now-(window.updated||0))>700&&frames.length){window.updated=now;let a=frames.slice().sort((a,b)=>a-b);$('#stats').textContent=canvas.width+' × '+canvas.height+' · '+(1000*a.length/a.reduce((a,b)=>a+b)).toFixed(1)+' FPS · P95 '+a[Math.floor(a.length*.95)].toFixed(1)+' ms · '+triangles+' tri'}
requestAnimationFrame(animate)}
requestAnimationFrame(animate)





