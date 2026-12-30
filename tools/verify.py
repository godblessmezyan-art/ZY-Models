from pathlib import Path
import hashlib,json
base=Path('release')
root=base/'models'
items=json.loads((root/'catalog.json').read_text('utf8'))
assert len(set((m['file'],m['node']) for m in items))==len(items)
expected={'index.html','style.css','app.js','LICENSE.txt','catalog.json'}
for m in items:
 assert m['count']>0 and len(m['dimensions'])==3 and max(m['dimensions'])>0
 expected.update([m['file']+'.glb',m['thumbnail']])
assert expected=={p.name for p in root.iterdir()}
manifest=''.join(hashlib.sha256((root/p).read_bytes()).hexdigest()+'  models/'+p+'\n' for p in sorted(expected))
(base/'checksums').write_bytes(manifest.encode())
print(len(expected),hashlib.sha256(manifest.encode()).hexdigest()[:12])
