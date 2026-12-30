import {show,light,reset} from './viewer'
const $=s=>document.querySelector(s),dialog=$('dialog'),q=$('#q')
let project='全部项目',tag='全部',items,request=0
function buttons(id,values,current,choose){
 const bar=$(id);bar.replaceChildren()
 for(let v of values){
 let b=document.createElement('button');b.textContent=v;b.className=v===current?'active':'';b.onclick=()=>{choose(v);render()};bar.append(b)
 }
}
function render(){
 buttons('#tabs',['全部项目','生存战争','苍穹旅人'],project,v=>{project=v;tag='全部'})
 let list=items.filter(m=>project==='全部项目'||m.project===project)
 buttons('#tags',['全部',...new Set(list.map(m=>m.tag))],tag,v=>tag=v)
 list=list.filter(m=>(tag==='全部'||tag===m.tag)&&[m.name,m.file,m.tag,m.node,m.project].join(' ').toLowerCase().includes(q.value.trim().toLowerCase()))
 $('#total').textContent=String(list.length).padStart(2,'0')
 $('#empty').textContent=list.length?'':'没有匹配的模型，请调整筛选条件'
 $('#grid').replaceChildren(...list.map(m=>{
 let el=document.createElement('button');el.className='card'
 el.innerHTML='<div class="art"><img alt="" src="'+m.thumbnail+'"><em>↻ 360°</em></div><div class="caption"><b>'+m.name+'</b><small>△ '+m.count.toLocaleString()+'</small>'+m.project+'　/　'+m.tag+'</div>'
 el.onclick=()=>openModel(m);return el
 }))
}
async function openModel(m){
 let id=++request
 $('#info').innerHTML='<b>'+m.name+' <small>'+m.project+' / '+m.tag+'</small></b>'+ (m.file.startsWith('Abyss')?'DAE → GLB':'Blender · GLB')+'　△ '+m.count.toLocaleString()+' 三角面　尺寸 '+m.dimensions.join(' × ')+'（模型单位）<br><a target="_blank" rel="noopener" href="https://github.com/godblessmezyan-art/'+m.repo+'/blob/'+m.commit+'/'+m.path+'">'+m.repo+' @ '+m.commit.slice(0,8)+'</a>　'+m.path+(m.node?' · GEO-'+m.node:'')+'<br>拖动旋转 · 滚轮或双指缩放 · 右键或双指拖动平移'
 dialog.showModal();$('canvas').style.visibility='hidden';$('#loading').textContent='正在加载三维模型…'
 try{await show(m);if(request===id){$('canvas').style.visibility='visible';$('#loading').textContent=''}}
 catch(e){console.error(e);if(request===id)$('#loading').textContent='加载失败，请检查连接和 WebGL 2 支持'}
}
$('#closeBtn').onclick=()=>dialog.close()
$('#reset').onclick=reset;$('#light').onclick=light;$('#bg').onclick=()=>$('#stage').classList.toggle('pale')
fetch('catalog.json').then(r=>r.json()).then(data=>{items=data;q.oninput=render;render()}).catch(()=>$('#empty').textContent='目录读取失败，请刷新重试')
