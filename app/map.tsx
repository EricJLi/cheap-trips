import { useEffect, useRef } from "react";
import L from "leaflet";
import land from "../public/land.json";
export default function World({
  points,
}: {
  points: { lat: number; lng: number; label: string; open: () => void }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const m = L.map(ref.current!, { minZoom: 1, maxZoom: 7 }).setView(
      [24, 10],
      2,
    );
    L.geoJSON(land as unknown as GeoJSON.FeatureCollection, {
      style: { color: "#afcbb5", weight: 1, fillOpacity: 1 },
    }).addTo(m);
    for (const p of points)
      L.marker([p.lat, p.lng], {
        title: p.label,
        icon: L.divIcon({
          html: p.label,
          className: "pin",
          iconSize: [76, 30],
        }),
      })
        .on("click", p.open)
        .addTo(m);
    if (points.length)
      m.fitBounds(
        points.map((p) => [p.lat, p.lng]),
        { padding: [45, 40], maxZoom: 5, animate: false },
      );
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
