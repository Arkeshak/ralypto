"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * ScrollTheme Controller
 * Seamlessly manages document.body[data-theme] transitions synchronized directly
 * with GSAP ScrollTrigger so that pinned sections, spacers, and virtual scroll
 * never trigger premature theme changes or white screen glitches.
 */
export default function ScrollTheme() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let triggers: ScrollTrigger[] = [];

    // Small delay to allow Next.js DOM and GSAP pin spacers to mount cleanly
    const timer = setTimeout(() => {
      const sections = document.querySelectorAll<HTMLElement>("[data-theme]");
      if (!sections.length) return;

      sections.forEach((sec, idx) => {
        const theme = sec.getAttribute("data-theme");
        if (!theme) return;

        const st = ScrollTrigger.create({
          id: `theme-${idx}-${theme}`,
          trigger: sec,
          start: "top 60%",
          end: "bottom 40%",
          onEnter: () => {
            document.body.setAttribute("data-theme", theme);
          },
          onEnterBack: () => {
            document.body.setAttribute("data-theme", theme);
          },
        });
        triggers.push(st);
      });
    }, 150);

    return () => {
      clearTimeout(timer);
      triggers.forEach((t) => t.kill());
      ScrollTrigger.getAll().forEach((t) => {
        if (t.vars.id?.startsWith("theme-")) t.kill();
      });
      document.body.removeAttribute("data-theme");
    };
  }, []);

  return null;
}
