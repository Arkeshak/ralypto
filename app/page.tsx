import Link from "next/link";
import { labs, getProject, projects, site, LabId } from "@/lib/content";
import NewHero from "@/components/home/NewHero";
import NewStats from "@/components/home/NewStats";
import LabPreview from "@/components/home/LabPreview";
import ScrollTheme from "@/components/home/ScrollTheme";
import TextReveal from "@/components/home/TextReveal";
import Marquee from "@/components/home/Marquee";
import HorizontalProjects from "@/components/home/HorizontalProjects";
import InteractiveConsole from "@/components/home/InteractiveConsole";
import { ScrollBar } from "@/components/home/Anim";
import { Reveal, StaggerIn, StaggerItem, Magnetic } from "@/components/motion/Reveal";

/* Homepage: hero, divisions, stats, products, why us, console, work, CTA. */

const divisions: { id: LabId; blurb: string; points: string[]; path: string }[] = [
  {
    id: "software",
    blurb: "Intelligent software built around how your business really works.",
    points: ["Web & mobile development", "Business systems, ERP & POS", "AI solutions & automation"],
    path: "~/software-lab",
  },
  {
    id: "creative",
    blurb: "Brands and digital experiences that get noticed.",
    points: ["Branding & graphic design", "Video production & motion", "Digital marketing"],
    path: "~/creative-studio",
  },
  {
    id: "hardware",
    blurb: "Connected devices, designed and prototyped in-house.",
    points: ["IoT & embedded systems", "Robotics & smart devices", "Hardware prototyping"],
    path: "~/hardware-lab",
  },
];

const why = [
  { t: "One team, many solutions", d: "Software, design and hardware under one roof." },
  { t: "Creative meets engineering", d: "Good looks and solid build, made together." },
  { t: "Built around real needs", d: "We start from your problem, not from a template." },
  { t: "Clients worldwide", d: "Based in Sri Lanka, working with businesses everywhere." },
];

const work = ["shop-erp", "cafe-brand", "pump-controller", "booking-agent", "tea-leaf-plucking-robot", "ai-security-monitoring"]
  .map((s) => getProject(s))
  .filter((p): p is NonNullable<typeof p> => Boolean(p));

export default function Home() {
  return (
    <div className="nh">
      <ScrollBar />
      <ScrollTheme />

      <NewHero />

      <div data-theme="light">
        <Marquee speed={26} />
      </div>

      {/* Divisions */}
      <section id="divisions" className="nh-section" data-theme="light" aria-labelledby="nh-div-h">
        <div className="nh-wrap">
          <Reveal className="nh-head">
            <p className="nh-kicker">What we do</p>
            <h2 id="nh-div-h">Three divisions.<br />One studio.</h2>
            <p className="nh-sub">Every capability under one roof — pick the lab that fits, or let us point you the right way.</p>
          </Reveal>
          <StaggerIn className="nh-rows" stagger={0.12}>
            {divisions.map((d, i) => {
              const lab = labs[d.id];
              return (
                <StaggerItem key={d.id} className={`nh-row${i % 2 ? " nh-row--flip" : ""}`}>
                  <div className="nh-row__copy">
                    <span className="nh-index" aria-hidden="true">0{i + 1}</span>
                    <h3>{lab.name}</h3>
                    <p className="nh-row__blurb">{d.blurb}</p>
                    <ul className="nh-points">
                      {d.points.map((p) => <li key={p}>{p}</li>)}
                    </ul>
                    <Link href={lab.path} className="nh-textlink">
                      Explore the {lab.name} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                  <Link href={lab.path} className="nh-row__shot" tabIndex={-1} aria-hidden="true">
                    <span className="nh-chrome"><i /><i /><i /><em>{d.path}</em></span>
                    <span className="nh-row__pv"><LabPreview id={d.id} /></span>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerIn>
        </div>
      </section>

      {/* Stats */}
      <section className="nh-statsband" data-theme="light" aria-label="Ralypto at a glance">
        <div className="nh-wrap">
          <NewStats
            items={[
              { n: 3, label: "Divisions", desc: "Software, Creative & Hardware in sync." },
              { n: 9, label: "Core services", desc: "From code & AI to IoT devices." },
              { n: projects.length, suffix: "+", label: "Projects delivered", desc: "Shipped for ambitious businesses." },
              { n: 100, suffix: "%", label: "Designed in-house", desc: "No templates, no outsourcing." },
            ]}
          />
        </div>
      </section>

      {/* Products */}
      <section className="nh-section nh-section--tight" data-theme="navy" aria-labelledby="nh-prod-h">
        <div className="nh-wrap">
          <Reveal className="nh-promo">
            <div className="nh-promo__copy">
              <p className="nh-kicker nh-kicker--amber">Ralypto Store · Exclusive products</p>
              <h2 id="nh-prod-h">Original hardware, engineered in-house.</h2>
              <p className="nh-sub nh-sub--dim">
                Smart gadgets and connected devices from the Hardware Lab — including CHIPI, our pocket companion.
              </p>
              <ul className="nh-promo__chips">
                <li>Custom PCBs & firmware</li>
                <li>Small-batch drops</li>
                <li>Early-bird pricing</li>
              </ul>
              <Magnetic>
                <Link href="/products" className="nh-btn nh-btn--amber">
                  Explore exclusive products <span aria-hidden="true">→</span>
                </Link>
              </Magnetic>
            </div>
            <Link href="/products" className="nh-orbit" aria-label="Open the Ralypto products store">
              <span className="nh-orbit__ring nh-orbit__ring--a" aria-hidden="true" />
              <span className="nh-orbit__ring nh-orbit__ring--b" aria-hidden="true" />
              <span className="nh-orbit__core" aria-hidden="true">
                <em>Hardware Lab</em>
                <b>CHIPI inside</b>
                <small>New releases →</small>
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Why */}
      <section className="nh-why" data-theme="amber" aria-labelledby="nh-why-h">
        <div className="nh-wrap">
          <Reveal>
            <p className="nh-kicker nh-kicker--dark">Why Ralypto</p>
            <h2 id="nh-why-h" className="nh-why__title">Built together, on purpose.</h2>
          </Reveal>
          <TextReveal
            as="p"
            className="nh-why__statement"
            text="We believe the best products happen when software, hardware, and design are built together as one continuous discipline."
          />
          <StaggerIn className="nh-why__grid" stagger={0.1}>
            {why.map((w, i) => (
              <StaggerItem key={w.t} className="nh-why__item">
                <span className="nh-why__n" aria-hidden="true">0{i + 1}</span>
                <h3>{w.t}</h3>
                <p>{w.d}</p>
              </StaggerItem>
            ))}
          </StaggerIn>
        </div>
      </section>

      <InteractiveConsole />

      <HorizontalProjects projects={work} />

      <div className="nh-marquee--dark" data-theme="dark">
        <Marquee reverse speed={32} />
      </div>

      {/* CTA */}
      <section className="nh-cta" data-theme="light" aria-labelledby="nh-cta-h">
        <div className="nh-wrap">
          <Reveal>
            <p className="nh-kicker nh-kicker--center">Have an idea?</p>
            <h2 id="nh-cta-h">Let&apos;s build it together.</h2>
            <p className="nh-sub nh-sub--center">Software, creative services, or innovative hardware — tell us where to start.</p>
            <Magnetic className="nh-cta__btn">
              <Link href="/contact" className="nh-btn nh-btn--amber nh-btn--lg">
                Contact Ralypto <span aria-hidden="true">→</span>
              </Link>
            </Magnetic>
            <p className="nh-cta__small">
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <span aria-hidden="true">·</span>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>
            </p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
