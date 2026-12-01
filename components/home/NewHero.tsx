"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react";
import { SoftwarePreview } from "@/components/HomeHero";
import CreativeHeroPreview from "@/components/CreativeHeroPreview";
import RobotArm from "@/components/RobotArm";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const LINES: { pre: string; verb: string; post: string }[] = [
  { pre: "We ", verb: "code", post: " it." },
  { pre: "We ", verb: "design", post: " it." },
  { pre: "We ", verb: "build", post: " it." },
];

const copy: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};

const rise: Variants = {
  hidden: { y: "112%" },
  show: { y: "0%", transition: { duration: 0.85, ease: EASE } },
};

const fade: Variants = {
  hidden: { opacity: 0, y: 22, filter: "blur(4px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EASE } },
};

export default function NewHero() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 18 });
  const sy = useSpring(my, { stiffness: 120, damping: 18 });

  /* Layers drift at different depths while the mouse moves. */
  const mainX = useTransform(sx, (v) => v * 10);
  const mainY = useTransform(sy, (v) => v * 8);
  const floatX = useTransform(sx, (v) => v * -14);
  const floatY = useTransform(sy, (v) => v * -12);

  /* The whole hero gently lifts away on scroll. */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);
  const heroFade = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0]);

  function parallax(e: React.PointerEvent) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  const initial = reduce ? false : "hidden";

  return (
    <section ref={sectionRef} className="nh-hero" data-theme="light" aria-labelledby="nh-h1">
      <span className="nh-hero__bg" aria-hidden="true" />
      <motion.div style={{ y: heroY, opacity: heroFade }} className="nh-wrap nh-hero__grid">
        <motion.div variants={copy} initial={initial} animate="show" className="nh-hero__copy">
          <motion.p variants={fade} className="nh-eyebrow">
            <span className="nh-eyebrow__dot" aria-hidden="true" />
            Ralypto · Sri Lanka · Worldwide
          </motion.p>
          <h1 id="nh-h1">
            {LINES.map((line, i) => (
              <span key={line.verb} className="nh-line" aria-label={`${line.pre}${line.verb}${line.post}`}>
                <motion.span variants={rise} aria-hidden="true">
                  {line.pre}
                  <span className="nh-verb">
                    {reduce ? (
                      <span className="nh-verb__bg nh-verb__bg--static" aria-hidden="true" />
                    ) : (
                      <motion.span
                        className="nh-verb__bg"
                        aria-hidden="true"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.55, delay: 0.6 + i * 0.14, ease: EASE }}
                      />
                    )}
                    <span className="nh-verb__text">{line.verb}</span>
                  </span>
                  {line.post}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p variants={fade} className="nh-lead">
            Intelligent software, creative digital experiences, and innovative
            hardware — designed and built under one roof.
          </motion.p>
          <motion.div variants={fade} className="nh-actions">
            <Link href="#divisions" className="nh-btn nh-btn--navy">
              Explore our services
            </Link>
            <Link href="/contact" className="nh-btn nh-btn--ghost">
              Start a project <span aria-hidden="true">→</span>
            </Link>
          </motion.div>
          <motion.ul variants={fade} className="nh-labs" aria-label="Our three divisions">
            <li><Link href="/software"><b aria-hidden="true">{"</>"}</b>Software Lab</Link></li>
            <li><Link href="/creative"><b aria-hidden="true">✦</b>Creative Studio</Link></li>
            <li><Link href="/hardware"><b aria-hidden="true">⬡</b>Hardware Lab</Link></li>
          </motion.ul>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.35, ease: EASE }}
          className="nh-visual"
          onPointerMove={parallax}
        >
          <motion.div style={reduce ? undefined : { x: mainX, y: mainY }} className="nh-shot nh-shot--main">
            <span className="nh-chrome" aria-hidden="true"><i /><i /><i /><em>~/ralypto — live build</em></span>
            <div className="nh-shot__body nh-shot__body--term"><SoftwarePreview /></div>
          </motion.div>
          <motion.div
            style={reduce ? undefined : { x: floatX, y: floatY }}
            initial={reduce ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
            className="nh-minis"
            aria-hidden="true"
          >
            <div className="nh-shot nh-mini">
              <span className="nh-mini__label">creative — reel.mp4</span>
              <div className="nh-shot__body nh-mini__body"><CreativeHeroPreview /></div>
              <span className="nh-tag">✦ Brand shipped</span>
            </div>
            <div className="nh-shot nh-mini">
              <span className="nh-mini__label">hardware — arm.dxf</span>
              <div className="nh-shot__body nh-shot__body--hw nh-mini__body"><RobotArm /></div>
              <span className="nh-tag nh-tag--live"><i />IoT · Online</span>
            </div>
          </motion.div>
          <span className="nh-stamp" aria-hidden="true">
            <svg viewBox="0 0 100 100">
              <path id="nhStampPath" d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" fill="none" />
              <text fontSize="10.5" fontWeight="700" letterSpacing="2.4">
                <textPath href="#nhStampPath">CODE · DESIGN · BUILD ·</textPath>
              </text>
            </svg>
            <b>✦</b>
          </span>
        </motion.div>
      </motion.div>

      <a href="#divisions" className="nh-scrollcue" aria-label="Scroll to services">
        <span>Scroll</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
