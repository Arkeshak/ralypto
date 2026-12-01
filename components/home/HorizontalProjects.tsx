"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { labs, Project } from "@/lib/content";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface HorizontalProjectsProps {
  projects: Project[];
}

/**
 * Sticky Horizontal Scroll Section (Desktop) + Smooth Snap Carousel (Mobile)
 * Uses pure CSS position:sticky inside a dynamic scroll runway (avoiding GSAP pin-spacer
 * reparenting and position:fixed bugs that cause blank/white screen glitches).
 */
export default function HorizontalProjects({ projects }: HorizontalProjectsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const section = sectionRef.current;
    const track = trackRef.current;
    const progressEl = progressRef.current;
    if (!section || !track) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ctx: gsap.Context | null = null;

    const setupMotion = () => {
      const desktop = window.innerWidth >= 820;
      setIsDesktop(desktop);

      // Reset inline styles when switching breakpoints
      if (ctx) {
        ctx.revert();
        ctx = null;
      }

      if (!desktop || reducedMotion) {
        section.style.height = "";
        gsap.set(track, { clearProps: "x,transform" });
        if (progressEl) progressEl.style.transform = "scaleX(0)";
        return;
      }

      const measureAndBind = () => {
        const scrollDistance = Math.max(0, track.scrollWidth - window.innerWidth);
        // Runway height = 1 viewport + horizontal travel distance (with subtle buffer)
        const runwayHeight = window.innerHeight + Math.max(scrollDistance, window.innerHeight * 0.8);
        section.style.height = `${Math.round(runwayHeight)}px`;

        if (ctx) ctx.revert();
        ctx = gsap.context(() => {
          gsap.fromTo(
            track,
            { x: 0 },
            {
              x: () => -Math.max(0, track.scrollWidth - window.innerWidth),
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.75,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  if (progressEl) {
                    progressEl.style.transform = `scaleX(${self.progress.toFixed(4)})`;
                  }
                  const idx = Math.min(
                    projects.length - 1,
                    Math.round(self.progress * (projects.length - 1))
                  );
                  setActiveIdx(idx);
                },
                onEnter: () => document.body.setAttribute("data-theme", "dark"),
                onEnterBack: () => document.body.setAttribute("data-theme", "dark"),
              },
            }
          );
        }, section);

        ScrollTrigger.refresh();
      };

      measureAndBind();

      // Re-measure if card images or fonts change track width
      const ro = new ResizeObserver(() => {
        if (window.innerWidth >= 820) {
          const newScrollDistance = Math.max(0, track.scrollWidth - window.innerWidth);
          const newRunway = window.innerHeight + Math.max(newScrollDistance, window.innerHeight * 0.8);
          if (Math.abs(section.offsetHeight - newRunway) > 8) {
            section.style.height = `${Math.round(newRunway)}px`;
            ScrollTrigger.refresh();
          }
        }
      });
      ro.observe(track);

      return () => ro.disconnect();
    };

    let cleanupRO = setupMotion();
    const onResize = () => {
      if (cleanupRO) cleanupRO();
      cleanupRO = setupMotion();
    };

    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (cleanupRO) cleanupRO();
      if (ctx) ctx.revert();
      section.style.height = "";
    };
  }, [projects]);

  // Track mobile horizontal scroll position for dots & buttons
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp || isDesktop) return;

    const onScroll = () => {
      const card = vp.querySelector<HTMLElement>(".yk-hcard");
      if (!card) return;
      const step = card.offsetWidth + 16;
      const idx = Math.min(projects.length - 1, Math.max(0, Math.round(vp.scrollLeft / step)));
      setActiveIdx(idx);
    };

    vp.addEventListener("scroll", onScroll, { passive: true });
    return () => vp.removeEventListener("scroll", onScroll);
  }, [isDesktop, projects.length]);

  const nudgeCarousel = useCallback(
    (dir: -1 | 1) => {
      if (isDesktop && sectionRef.current) {
        const sec = sectionRef.current;
        const startY = sec.offsetTop;
        const maxScroll = Math.max(1, sec.offsetHeight - window.innerHeight);
        const targetIdx = Math.min(projects.length - 1, Math.max(0, activeIdx + dir));
        const ratio = projects.length > 1 ? targetIdx / (projects.length - 1) : 0;
        window.scrollTo({ top: startY + ratio * maxScroll, behavior: "smooth" });
        return;
      }

      const vp = viewportRef.current;
      if (!vp) return;
      const card = vp.querySelector<HTMLElement>(".yk-hcard");
      const step = (card?.offsetWidth || 300) + 16;
      vp.scrollBy({ left: dir * step, behavior: "smooth" });
    },
    [isDesktop, activeIdx, projects.length]
  );

  return (
    <section
      ref={sectionRef}
      className="yk-hscroll"
      data-theme="dark"
      aria-labelledby="hm-work"
    >
      <div className="yk-hscroll__pin">
        <div className="hm-wrap yk-hscroll__header-wrap">
          <header className="yk-hscroll__header">
            <div className="yk-hscroll__title-group">
              <p className="hm-tag yk-hscroll__eyebrow">Selected Portfolio</p>
              <h2 id="hm-work">Selected work.</h2>
            </div>

            <div className="yk-hscroll__actions">
              <div className="yk-hscroll__nav" aria-label="Project carousel controls">
                <button
                  type="button"
                  className="yk-hscroll__arrow"
                  onClick={() => nudgeCarousel(-1)}
                  disabled={activeIdx === 0}
                  aria-label="Previous project"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="yk-hscroll__arrow"
                  onClick={() => nudgeCarousel(1)}
                  disabled={activeIdx >= projects.length - 1}
                  aria-label="Next project"
                >
                  ›
                </button>
              </div>

              <Link href="/work" className="yk-hscroll__all">
                View all projects <span aria-hidden="true">›</span>
              </Link>
            </div>
          </header>
        </div>

        <div ref={viewportRef} className="yk-hscroll__track-viewport">
          <div ref={trackRef} className="yk-hscroll__track">
            {projects.map((p, idx) => {
              const labName = labs[p.labs[0]]?.name || "Ralypto Studio";
              const img = p.images?.[0] || "/work/digital-product-bg.jpg";
              const webp = img.replace(/\.(png|jpe?g)$/i, ".webp");

              return (
                <article key={p.slug} className="yk-hcard">
                  <Link
                    href={`/work/${p.slug}`}
                    className="yk-hcard__media"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <picture>
                      {webp !== img && <source srcSet={webp} type="image/webp" />}
                      <img
                        src={img}
                        alt={p.title}
                        width={640}
                        height={400}
                        loading="eager"
                        fetchPriority={idx < 3 ? "high" : "auto"}
                        decoding="async"
                      />
                    </picture>
                  </Link>
                  <div className="yk-hcard__body">
                    <span className="yk-hcard__tag">{labName}</span>
                    <h3 className="yk-hcard__title">
                      <Link href={`/work/${p.slug}`}>{p.title}</Link>
                    </h3>
                    <p className="yk-hcard__summary">{p.summary}</p>
                    <Link href={`/work/${p.slug}`} className="yk-hcard__link">
                      Explore case study <span aria-hidden="true">›</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="hm-wrap yk-hscroll__footer">
          <div className="yk-hscroll__progress" aria-hidden="true">
            <div ref={progressRef} className="yk-hscroll__progress-fill" />
          </div>
          <span className="yk-hscroll__counter">
            0{activeIdx + 1} / 0{projects.length}
          </span>
        </div>
      </div>
    </section>
  );
}
