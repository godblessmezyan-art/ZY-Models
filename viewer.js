import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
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
export async function show(m,thumb=false){
 if(!r)init()
 let id=++seq
 if(last!==m.file){
 let a=(await loader.loadAsync(m.file+'.glb')).scene
 if(id!==seq)return
 asset?.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})
 asset=a;last=m.file
 }
 if(obj)scene.remove(obj)
 obj=new T.Group()
 let model=asset.clone()
 if(m.node){
 let parts=model.children.filter(x=>[m.node,m.node+'_fine'].includes(x.name.slice(4)))
 if(!parts.length)throw Error(m.node)
 model=new T.Group().add(...parts)
 }
 let count=0
 model.traverse(o=>{if(o.isMesh){count+=(o.geometry.index||o.geometry.attributes.position).count/3;o.material.side=T.DoubleSide}})
 let box=new T.Box3().setFromObject(model,true),center=box.getCenter(new T.Vector3()),radius=0,v=new T.Vector3()
 model.traverse(o=>{if(o.isMesh){let p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)radius=Math.max(radius,v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).distanceTo(center))}})
 if(!radius)throw Error('empty')
 model.position.sub(center);obj.add(model);obj.scale.setScalar(1/radius);scene.add(obj)
 obj.userData.side=m.file.startsWith('Abyss')?-.64:.84
 if(thumb)size(512,380);else size()
 return {count,dimensions:box.getSize(v).toArray().map(x=>+x.toFixed(2)),image:thumb?r.domElement.toDataURL('image/webp',.9):null}
}
window.inspectModel=show
