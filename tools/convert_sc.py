from pathlib import Path
import sys,xml.etree.ElementTree as ET
import bpy,mathutils as M
src,out=map(Path,sys.argv[-2:])
def atlas(k):
 if k.startswith("Home"):return "HomeFurniture"
 if k.startswith("Pyramid"):return "PyramidGuardians" if k in ("PyramidMummy","PyramidPharaoh") else "PyramidDecor"
 for a,names in {
  'FourSaintsArmorV3':'BaihuLegArmorV3 XuanwuArmorV3 ZhuqueBootsV3',
  'SkyFauna':'Prismback Starfinch ThunderHawk','LargeWildlife':'CloudwingRay MossbackTurtle',
  'WildArthropods':'FiddlerCrab SandScorpion','WildlifePalette':'Cat Chicken Rabbit Fox',
  'Christmas':'CandyCane ChristmasPresent ChristmasStocking ChristmasStockingFull',
  'SantaVisit':'WinterSanta WinterSleigh','Anubis':'AnubisHeart','KellyExpansion':'KellyFruits',
  'StormhammerAwakened':'ThunderSpear'}.items():
  if k in names.split():return a
 return k
for f in sorted((src/'Models').glob('*.dae')):
 if f.stem.startswith('Abyss'):continue
 bpy.ops.wm.read_factory_settings(use_empty=True)
 doc=ET.parse(f)
 for e in doc.iter():e.tag=e.tag.split('}')[-1]
 # These generators write Blender UVs. The other assets use top-left texture coordinates.
 native=f.stem.startswith(('Pyramid','Christmas','CandyCane','Winter','SantaSuit','Chef','T34Tank','OffroadCar','Airship','KellyFruits'))
 pts=[];uvs=[]
 def build(n,parent):
  w=parent.copy()
  for a in n:
   if a.tag=='matrix':w=w@M.Matrix(list(zip(*[iter(map(float,a.text.split()))]*4)))
   if a.tag=='translate':w=w@M.Matrix.Translation(M.Vector(list(map(float,a.text.split()))))
   assert a.tag not in ['rotate','scale'],f
  for ref in n.findall('instance_geometry'):
   g=doc.find(".//geometry[@id='%s']/mesh"%ref.get('url')[1:])
   arrays={s.get('id'):list(map(float,s.findtext('float_array').split())) for s in g.findall('source')}
   pos=arrays[g.find('vertices/input').get('source')[1:]]
   for tr in g.findall('triangles'):
    uv=arrays[tr.find("input[@semantic='TEXCOORD']").get('source')[1:]]
    idx=list(map(int,tr.findtext('p').split()))
    pts.extend(w@M.Vector(pos[i*3:i*3+3]) for i in idx[::3])
    uvs.extend((uv[2*i],uv[2*i+1] if native else 1-uv[2*i+1]) for i in idx[2::3])
  for child in n.findall("node"):build(child,w)
 for_node=doc.findall('.//visual_scene/node')
 for n in for_node:build(n,M.Matrix.Identity(4))
 assert pts,f
 mesh=bpy.data.meshes.new(f.stem)
 mesh.from_pydata(pts if doc.findtext('.//up_axis')=='Z_UP' else [(x,-z,y) for x,y,z in pts],[],list(zip(*[iter(range(len(pts)))]*3)))
 layer=mesh.uv_layers.new()
 for loop,uv in zip(layer.data,uvs):loop.uv=uv
 bpy.context.collection.objects.link(bpy.data.objects.new('GEO-'+f.stem,mesh))
 m=bpy.data.materials.new('Atlas');m.use_nodes=True
 png=src/'Textures'/(atlas(f.stem)+'.png')
 if png.exists():
  t=m.node_tree.nodes.new('ShaderNodeTexImage');t.interpolation='Closest';t.image=bpy.data.images.load(str(png.resolve()))
  m.node_tree.links.new(t.outputs[0],m.node_tree.nodes.get('Principled BSDF').inputs[0])
 else:print('CLAY',f.stem)
 mesh.materials.append(m)
 bpy.ops.export_scene.gltf(filepath=str((out/(f.stem+'.glb')).resolve()),export_format='GLB')

