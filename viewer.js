import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
import {clone} from 'three/addons/utils/SkeletonUtils.js'
let r,camera,ctrl,scene,obj,seq=0,last,asset,sun
function init(){
 r=new T.WebGLRenderer({canvas:document.querySelector('canvas'),alpha:true,antialias:true,preserveDrawingBuffer:true})
 scene=new T.Scene()
 camera=new T.PerspectiveCamera(33,1,.005,120)
 ctrl=new OrbitControls(camera,r.domElement)
 ctrl.minDistance=.2;ctrl.maxDistance=25
 ctrl.addEventListener('change',draw)
 sun=new T.DirectionalLight(0xffeedb,2.3);sun.position.set(4,7,4)
 let rim=new T.DirectionalLight(0xbcdfff,2);rim.position.set(-4,2,-3)
 scene.add(new T.HemisphereLight(0xfffcff,0xbfc9ef,2.35),sun,rim)
 window.addEventListener('resize',()=>{if(r.domElement.clientWidth)size()})
}
function draw(){r.render(scene,camera)}
function size(w=r.domElement.clientWidth,h=r.domElement.clientHeight){
 r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();reset()
}
export function reset(){
 ctrl.target.set(0,0,0);camera.position.set(obj?.userData.side||.84,.5,obj?.userData.side<0?-1:1).setLength(3.65/Math.min(1,camera.aspect));ctrl.update();draw()
}
export function light(){sun.intensity=sun.intensity===2.3?5:2.3;draw()}
// The game stores three overlapping levels of detail and unit-box coordinates.
// Use the closest mesh and representative placements from the district plans.
const proportions={
 citadel:[201,389,120],duomo:[106,184,53],senate:[120,106,74],transept:[91,151,75],
 abbey:[153,135,101],chateau:[138,157,84],manor:[60,47,51],sanctum:[67,93,65],
 village:[71,32,59],basilica:[69,179,74],minster:[71,126,67],choir:[71,126,67],
 mage:[29,104,29],palace:[75,47,43],spire:[26,91,24],clock:[32,123,33],
 wall:[47,18,7],tower:[13,38,13],gate:[55,62,26],bridge:[78,21,20],
 rotunda:[146,184,142],court:[111,80,109],dome:[136,152,109],bailey:[274,170,230],
 guild:[17,25,9],croft:[17,25,13],villa:[18,32,21],aerostat:[1,1.48,1],
 cart:[1.78,2.25,4.9],carriage:[2.08,2.67,5.3],stall:[3.25,3.12,2.55],
 sails:[19,24,17],tavern:[9.5,14,9.7],gables:[10.5,14,9.7],tudor:[10.8,12,9.7],cottage:[10,11.5,9.7]
}
function prepare(a,file){
 if(/^sky-(heritage|bell)-/.test(file)){
  const key=file.split('-')[2],near=a.getObjectByName('GEO-'+key+'-0')
  if(!near)throw Error(file)
  a.clear().add(near)
  a.scale.set(...proportions[key])
 }
 a.traverse(o=>{
  if(!o.isMesh)return
  const mat=o.material
  if(mat.vertexColors){mat.metalness=0;mat.roughness=.78;mat.color.setRGB(1.12,1.12,1.12)}
  if(file==='sky-war-legions'){
   const color=o.geometry.attributes.color
   for(let i=0;i<color.count;i++)
    if(color.getX(i)>.94&&color.getZ(i)>.94&&color.getY(i)<.04)color.setXYZ(i,.045,.22,.52)
   color.needsUpdate=true
  }
  if(/^sc-(Gear|Piston|Wheel|Train|SteamBoat)/.test(file))mat.color.setHex(0x9ba8b5)
 })
}
export async function show(m,thumb=false){
 if(!r)init()
 let id=++seq
 if(last!==m.file){
 let a=(await loader.loadAsync(m.file+'.glb')).scene
 if(id!==seq)return
 asset?.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const t of Object.values(o.material))if(t?.isTexture)t.dispose();o.material.dispose();o.skeleton?.dispose()}})
 prepare(a,m.file);asset=a;last=m.file
 }
 if(obj){scene.remove(obj);obj.traverse(o=>o.skeleton?.dispose())}
 obj=new T.Group()
 let model=clone(asset)
 if(m.node){
 let parts=model.children.filter(x=>[m.node,m.node+'_fine'].includes(x.name.slice(4)))
 if(!parts.length)throw Error(m.node)
 model=new T.Group().add(...parts)
 }
 let count=0
 model.traverse(o=>{if(o.isMesh){count+=(o.geometry.index||o.geometry.attributes.position).count/3;o.material.side=T.DoubleSide}})
 model.updateMatrixWorld(true);model.traverse(o=>o.skeleton?.update());let box=new T.Box3().setFromObject(model,true),center=box.getCenter(new T.Vector3()),radius=0,v=new T.Vector3()
 model.traverse(o=>{if(o.isMesh){let p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)radius=Math.max(radius,o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld).distanceTo(center))}})
 if(!radius)throw Error('empty')
 model.position.sub(center);obj.add(model);obj.scale.setScalar(1/radius);scene.add(obj)
 obj.userData.side=m.file.startsWith('Abyss')||m.file.startsWith('sc-')?-.64:.84
 if(thumb)size(512,380);else size()
 return {count,dimensions:box.getSize(v).toArray().map(x=>+x.toFixed(2)),image:thumb?r.domElement.toDataURL('image/webp',.9):null}
}
window.inspectModel=show
