import BackToTop from "./back-to-top";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import "@fontsource/dm-serif-display/latin-400.css";
import "leaflet/dist/leaflet.css";
import "./style.css";
export const metadata = { title: "Cheap Trips | Discover your next getaway" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body tabIndex={-1}>
        {children}
        <BackToTop />
      </body>
    </html>
  );
}
