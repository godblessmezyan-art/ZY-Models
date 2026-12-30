import bpy,sys,pathlib,os
for f in pathlib.Path(sys.argv[-1]).glob('Models/Abyss*.dae'):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 import xml.etree.ElementTree as ET,mathutils as M
 doc=ET.parse(f)
 for e in doc.iter():e.tag=e.tag.split('}')[-1]
 def build(n,parent):
  mat=n.findtext('matrix')
  assert mat
  w=parent@M.Matrix(list(zip(*[iter(map(float,mat.split()))]*4)))
  for ref in n.findall('instance_geometry'):
   g=doc.find(".//geometry[@id='%s']/mesh"%ref.get('url')[1:])
   arrays={s.get('id'):list(map(float,s.findtext('float_array').split())) for s in g.findall('source')}
   pos=arrays[g.find('vertices/input').get('source')[1:]]
   tr=g.find('triangles')
   uv=arrays[tr.find("input[@semantic='TEXCOORD']").get('source')[1:]]
   idx=list(map(int,tr.findtext('p').split()))
   pts=[w@M.Vector(pos[i*3:i*3+3]) for i in idx[::3]]
   mesh=bpy.data.meshes.new(n.get('id'))
   mesh.from_pydata([(x,-z,y) for x,y,z in pts],[],list(zip(*[iter(range(len(pts)))]*3)))
   layer=mesh.uv_layers.new()
   for loop,i in zip(layer.data,idx[2::3]):loop.uv=(uv[2*i],1-uv[2*i+1])
   bpy.context.collection.objects.link(bpy.data.objects.new(n.get('id'),mesh))
  for c in n.findall('node'):build(c,w)
 for n in doc.findall('.//visual_scene/node'):build(n,M.Matrix.Identity(4))
 m=bpy.data.materials.new('Atlas');m.use_nodes=True
 t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.interpolation='Closest';t.image=bpy.data.images.load(str((f.parent.parent/'Textures'/(f.stem+'.png')).resolve()))
 m.node_tree.links.new(t.outputs[0],m.node_tree.nodes.get('Principled BSDF').inputs[0])
 for o in bpy.context.scene.objects:
  if o.type=='MESH':
   assert o.data.uv_layers
   o.data.materials.clear();o.data.materials.append(m)
 bpy.ops.export_scene.gltf(filepath=os.path.abspath('dist/'+f.stem+'.glb'),export_format='GLB')
