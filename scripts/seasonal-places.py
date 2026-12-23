"""Match distinct local sights to climate windows. See README for sources."""
import json
import math
import re
import sys
from collections import Counter
import shapely as geo
from scipy.spatial import cKDTree

def read(path):
    with open(path) as f:
        return json.load(f)

borders = {}
for f in read(sys.argv[2])["features"]:
    polygon = geo.geometry.shape(f["geometry"])
    geo.prepare(polygon)
    borders.setdefault(f["properties"]["ISO_A2_EH"], []).append(polygon)

def xyz(lat, lon):
    a, b = math.radians(lat), math.radians(lon)
    return math.cos(a)*math.cos(b), math.cos(a)*math.sin(b), math.sin(a)

patterns = {
    "art": "art museum|museum of .*art|art gallery|fine arts|kunsthalle|pinacoteca",
    "history": "museum|museo|musée|museu|exhibition hall",
    "stage": "opera house|concert hall|philharmonic|symphony hall",
    "food": "food market|farmers.? market|fish market|fruit market|mercado|bazaar|souk|souq|public market|night market",
    "garden": "garden|arboretum|botanic|jardin",
    "wild": "wetlands?|bird sanctuary|wildlife refuge|nature reserve|bird park",
    "sea": "beach|playa|praia|plage",
    "water": "waterfront|promenade|boardwalk|riverwalk|harbou?r|marina|pier|quay",
    "view": "viewpoint|lookout|mirador|observation deck",
    "fort": "fortress|castle|palace|fort|château|castillo|citadel",
    "park": "park|parque|parc",
    "square": "square|piazza|plaza|old town|historic district",
    "architecture": "cathedral|basilica|mosque|temple|monastery|pagoda|abbey|shrine|church",
}
rules = [(key,re.compile(r"\b("+pattern+r")\b",re.I)) for key,pattern in patterns.items()]
points=[]
for line in open(sys.argv[1]):
    name,title,a,b=json.loads(line)
    if re.search("Cavendish Square|circuit|shops|cinema|waterfront hall|yacht club|hurricane harbor|aqua park|mall|sports|business park|ballpark|TD Garden|Telus Garden|Madison Square Garden|bank street promenade|parking|industrial|airport|cemetery|hotel|parking|shopping|water park|theme park|business|amusement|resort|car park|memorial|war |military|zoo|prison|concentration|stadium|office|cruise|terminal|nude|nudist|grave|trailer|skate|golf|adventure|campground|national park|safari|fun park|retail",name,re.I):
        continue
    for kind,rule in rules:
        if rule.search(name):
            points.append((name,title,a,b,kind))
            break

tree=cKDTree([xyz(a,b) for _,_,a,b,_ in points])
climate=read("app/normals.json")
result={}
for code,(city,region,a,b) in read("app/catalog.json").items():
    base=xyz(a,b)
    options=[]
    for j in tree.query_ball_point(base,35/6371):
        name,title,x,y,kind=points[j]
        if region in borders and not any(geo.contains_xy(p,y,x) for p in borders[region]):
            continue
        dist=round(math.dist(base,xyz(x,y))*6371)
        city_match=city.lower() in title.lower()
        if dist>22 and not city_match:
            continue
        options.append((dist/5 - 6*city_match + len(name)/60,kind,name,title,dist))
    months=climate[code]
    choices=[None]*4
    kinds=set()
    names=set()
    # Reserve indoor stops for the harshest quarter first.
    periods=[]
    for i in range(4):
        ids=[(3*i+j)%12 for j in (-1,0,1)]
        temp=sum(months[j] for j in ids)/3
        rain=sum(months[j+24] for j in ids)/3
        periods.append((abs(temp-21)+rain/12,i,temp))
    for severity,i,temp in sorted(periods,reverse=True):
        season=(i+2*(a<0))%4
        preference=[
            "stage history art architecture food fort",
            "garden wild park architecture square fort",
            "sea water view square park stage",
            "food fort park garden view art"
        ][season].split()
        if severity>19: preference=["history","art","stage","architecture"]+preference
        elif temp>24: preference=["sea","water"]+preference
        def score(o):
            cost,k,n,_,_=o
            return cost+(preference.index(k) if k in preference else 8)+12*(k in kinds)
        valid=[o for o in options if o[2].casefold() not in names and (o[1]!='sea' or temp>=17)]
        if valid:
            _,kind,name,title,d=min(valid,key=lambda o:(score(o),o))
            kinds.add(kind)
            names.add(name.casefold())
            choices[i]=[kind,name,title,d]
    if names:
        result[code]=choices
print(Counter(sum(bool(p) for p in v) for v in result.values()))
with open("app/seasonal-places.json","w") as out:
    out.write("{\n"+",\n".join('  "' + c + '": '+json.dumps(v,ensure_ascii=False) for c,v in result.items())+"\n}\n")
