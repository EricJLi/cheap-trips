import { useEffect, useRef } from "react";
import L from "leaflet";
import land from "../public/land.json";
export default function World({
  points,
}: {
  points: {
    lat: number;
    lng: number;
    name: string;
    label: string;
    open: () => void;
  }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const m = L.map(ref.current!, { minZoom: 0, maxZoom: 10 }).setView(
      [24, 10],
      2,
    );
    L.geoJSON(land as unknown as GeoJSON.FeatureCollection, {
      style: { color: "#afcbb5", weight: 1, fillOpacity: 1 },
    }).addTo(m);
    const markers = L.layerGroup().addTo(m);
    function draw() {
      markers.clearLayers();
      const groups: { center: L.Point; items: typeof points }[] = [];
      for (const p of points) {
        const center = m.project([p.lat, p.lng]);
        const nearby = groups.find(
          (g) =>
            Math.abs(g.center.x - center.x) < 82 &&
            Math.abs(g.center.y - center.y) < 36,
        );
        if (nearby) nearby.items.push(p);
        else groups.push({ center, items: [p] });
      }
      for (const { items } of groups) {
        const p = items[0],
          many = items.length > 1;
        const marker = L.marker([p.lat, p.lng], {
          title: many ? items.length + " airports" : p.name,
          icon: L.divIcon({
            html: many ? items.length + " trips" : p.label,
            className: "pin",
            iconSize: [76, 30],
          }),
        }).addTo(markers);
        if (!many) {
          marker.on("click", p.open);
          continue;
        }
        marker.bindPopup(
          () => {
            const list = document.createElement("div");
            list.className = "airportList";
            for (const item of items) {
              const button = document.createElement("button");
              button.textContent = item.name + " · " + item.label;
              button.onclick = item.open;
              list.append(button);
            }
            return list;
          },
          { maxHeight: 210, minWidth: 200 },
        );
      }
    }
    if (points.length)
      m.fitBounds(
        points.map((p) => [p.lat, p.lng]),
        { padding: [45, 40], maxZoom: 5, animate: false },
      );
    draw();
    m.on("zoomend", draw);
    return () => {
      m.remove();
    };
  }, [points]);
  return (
    <div
      ref={ref}
      style={{
        height: 490,
        background: "#dfedef",
        borderRadius: 20,
        zIndex: 0,
      }}
    />
  );
}
