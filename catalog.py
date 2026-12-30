import json
items=[]
def add(file,name,tag,node=''):
 sc=file.startswith('Abyss')
 items.append(dict(file=file.split('/')[-1],name=name,tag=tag,node=node,project='生存战争' if sc else '苍穹旅人',repo='Survivalcraft2' if sc else '3d-study',commit='214ab9ee4196a76f5b96f18428e200f23c084538' if sc else '9ecef38b2583cacfd156afec7c32b0fcc4350a96',path='SCIE-Port/src/SCIEPort/Assets/Models/'+file+'.dae' if sc else 'apps/web/train/'+file+'.glb'))
add('AbyssBoneDragon','深渊骨龙','生物')
add('assets/luxury_private_carriage','豪华悬浮车厢','载具')
add('AbyssCerberus','地狱三头犬','生物')
add('frost/frostcrown','霜冠修道院','建筑','abbey')
add('AbyssNightmareKnight','梦魇骑士','角色')
add('saints/saintlight','天体仪基座','装置','orrery')
add('AbyssReaper','深渊之镰','武器')
for file,names in [('frost/frostcrown','span:霜谷桥跨 observatory:观星台 gate:霜冠关门 refuge:雪山驿站 ruin:冰湖遗迹'),('marches/eastroad','fort:东境城堡 chapel:东境礼拜堂 port:东境港口 tower:瞭望塔 guild:公会大厅 chalet:山间木屋'),('saints/saintlight','temple:圣光神殿 memorial:纪念碑 viaduct:高架桥段 abbey:圣光修道院'),('rooms/hearths','inn:旅店楼 hall:公会厅堂')]:
 for pair in names.split():
  node,name=pair.split(':');add(file,name,'建筑' if '内景' in name else '建筑',node)
json.dump(items,open('dist/catalog.json','w'),ensure_ascii=False,indent=2)
