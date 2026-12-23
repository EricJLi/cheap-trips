import { PlaneTakeoff } from "lucide-react";
import "./guides.css";
export default function Guides({ children }: { children: React.ReactNode }) {
  return (
    <div className="travel">
      <nav aria-label="Main">
        <a href="/">
          <strong>
            <PlaneTakeoff />
            Cheap Trips
          </strong>
        </a>
        <a href="/destinations">All destinations</a>
      </nav>
      <main>{children}</main>
      <footer>
        <a href="/">Search trips</a> · <a href="/photos">Photo credits</a> ·
        Climate data from <a href="https://open-meteo.com/">Open-Meteo</a> and{" "}
        <a href="https://www.worldclim.org/data/worldclim21.html">WorldClim</a>
      </footer>
    </div>
  );
}
