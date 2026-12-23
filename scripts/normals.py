"""Extract WorldClim 2.1 monthly normals from tmax, tmin and prec ZIPs."""
import io
import json
import sys
import zipfile

import numpy as np
from PIL import Image
from scipy.spatial import cKDTree

with open("app/catalog.json") as source:
    airports = json.load(source)
values = {code: [] for code in airports}
for var, path in zip(["tmax", "tmin", "prec"], sys.argv[1:], strict=True):
    with zipfile.ZipFile(path) as archive:
        for month in range(1, 13):
            name = f"wc2.1_10m_{var}_{month:02}.tif"
            grid = np.array(Image.open(io.BytesIO(archive.read(name))))
            assert grid.shape == (1080, 2160)
            if month == 1:
                y, x = np.where((grid >= (-90 if var != "prec" else 0)) & (grid < 10000))
                lat, lon = np.radians(90-(y+.5)/6), np.radians((x+.5)/6-180)
                tree = cKDTree(np.stack([np.cos(lat)*np.cos(lon), np.cos(lat)*np.sin(lon), np.sin(lat)], axis=1))
                indices = {}
                for code, (_, _, a, b) in airports.items():
                    a, b = np.radians([a, b])
                    d, i = tree.query([np.cos(a)*np.cos(b), np.cos(a)*np.sin(b), np.sin(a)])
                    if d*6371 > 35:
                        print(var, code, round(d*6371))
                    indices[code] = y[i], x[i]
            for code, index in indices.items():
                v = float(grid[index])
                assert (0 <= v < 10000 if var == "prec" else -90 <= v <= 60)
                values[code].append(round(v))
with open("app/normals.json", "w") as out:
    json.dump(values, out, separators=(",", ":"))
