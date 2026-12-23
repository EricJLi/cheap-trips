"""Project Natural Earth land on a repeating rectangular card background."""
import json
with open("public/land.json") as f:
    polygons = json.load(f)["features"]
with open("public/atlas.svg","w") as svg:
    print('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3600 1800" preserveAspectRatio="none"><rect width="100%" height="100%" fill="#c1dedd"/>',file=svg)
    for p in polygons:
        assert p["geometry"]["type"]=="Polygon"
        path = "".join("M"+" ".join(f"{round(1800+10*x)},{round(900-10*y)}" for x,y in ring)+"Z" for ring in p["geometry"]["coordinates"])
        print(f'<path d="{path}" fill="#f3efd9" stroke="#9cbea6" stroke-width="2" fill-rule="evenodd"/>',file=svg)
    print('</svg>',file=svg)
