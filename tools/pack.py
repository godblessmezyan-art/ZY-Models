import sys,struct,json,shutil,subprocess,concurrent.futures
from pathlib import Path
raw,study=map(Path,sys.argv[1:])
dest=Path('release/models')
def pack(pair):
 f,name=pair
 target=dest/(name+'.glb')
 b=f.read_bytes()
 j=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
 assert all('uri' not in x for x in j.get('images',[])),f
 if 'EXT_meshopt_compression' in j.get('extensionsRequired',[]) or j.get('skins'):shutil.copyfile(f,target)
 else:
  subprocess.run(['node','node_modules/gltfpack/cli.js','-i',str(f),'-o',str(target),'-c']+(['-kn'] if name.startswith('sky-') else []),check=True)
work=[]
for f in (study/'apps/web/train').rglob('*.glb'):
 if f.stem in ['eastroad','frostcrown','saintlight','hearths']:
  shutil.copyfile(f,dest/f.name)
  continue
 if f.stem=='luxury_private_carriage':continue
 work.append((f,'sky-'+f.relative_to(study/'apps/web/train').parts[0]+'-'+f.stem))
for name in ['Silvermere','loggia','falcon']:work.append((raw.parent/(name+'.glb'),'sky-'+name))
work.extend((f,'sc-'+f.stem) for f in raw.glob('*.glb'))
with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(pack,work))
print(len(work))
