"""Build from a local copy of https://ourairports.com/data/airports.csv (public domain)."""
import csv
import json
import re
import sys

with open("app/locations.json") as source:
    existing = set(json.load(source))
with open(sys.argv[1], encoding="utf8") as source:
    rows = sorted(csv.DictReader(source), key=lambda r: r["iata_code"])
catalog = {}
for row in rows:
    code = row["iata_code"]
    city = row["municipality"].strip()
    country = row["iso_country"]
    if (row["type"] != "large_airport" or row["scheduled_service"] != "yes"
            or not re.fullmatch("[A-Z]{3}", code) or code in existing
            or not city or not re.fullmatch("[A-Z]{2}", country)):
        continue
    catalog[code] = [city, country, round(float(row["latitude_deg"]), 3),
                     round(float(row["longitude_deg"]), 3)]
with open("app/catalog.json", "w") as out:
    out.write("{\n" + ",\n".join("  " + json.dumps(k) + ": " + json.dumps(v, ensure_ascii=False)
                                  for k, v in catalog.items()) + "\n}\n")
