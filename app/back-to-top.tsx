"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 480);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      className="backToTop"
      aria-label="Back to top"
      title="Back to top"
      onClick={() => {
        document.body.focus({ preventScroll: true });
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        window.scrollTo({
          top: 0,
          behavior: reduced.matches ? "instant" : "smooth",
        });
      }}
    >
      <ArrowUp size={24} aria-hidden="true" />
    </button>
  );
}
