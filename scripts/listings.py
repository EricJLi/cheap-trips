"""Extract geographic facts from the English Wikivoyage pages-articles dump."""
import bz2
import json
import re
import sys
from xml.etree.ElementTree import iterparse

listing = re.compile(r"\{\{(?:see|do|buy|listing)\s*\|([^{}]+)", re.I)
fields = re.compile(r"(?:^|\|)\s*(name|lat|long)\s*=\s*([^|\n]+)", re.I)
for _, page in iterparse(bz2.open(sys.argv[1])):
    if not page.tag.endswith("}page"):
        continue
    title = page.findtext("{*}title")
    if page.findtext("{*}ns") == "0":
        for item in listing.finditer(page.findtext(".//{*}text") or ""):
            data = {k.lower(): v.strip() for k,v in fields.findall(item[1])}
            name = data.get("name", "")
            if not 5 <= len(name) <= 55 or re.search(r"[<>=\[\]{}]|closed|disused|abandoned|private|destroyed|demolished|^the museum$|^museum$|^national park$|^beach$|^city park$|^central park$|^old town$|^town hall$|^cathedral$|^main square$|^central market$|^botanical garden[s]?$",name,re.I):
                continue
            try:
                lat, lon = float(data["lat"]), float(data["long"])
            except (KeyError, ValueError):
                continue
            if abs(lat)<=90 and abs(lon)<=180:
                print(json.dumps([name,title,lat,lon], ensure_ascii=False))
    page.clear()
