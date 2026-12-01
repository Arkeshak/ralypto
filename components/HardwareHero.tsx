import Link from "next/link";
import { labs } from "@/lib/content";
import BlueprintDraw from "./BlueprintDraw";

const stats = [
  { value: "07", label: "Engineering disciplines" },
  { value: "13+", label: "Tools & platforms" },
  { value: "CAD→PCB→3D print", label: "Full stack in-house" },
];

export default function HardwareHero() {
  return (
    <div className="hw-hero">
      <div className="hw-hero__sheet" aria-hidden="true">
        <div className="hw-hero__sheet-bar">
          <span className="hw-hero__dots">
            <i />
            <i />
            <i />
          </span>
          <span className="hw-hero__sheet-title">RALYPTO — DWG-HW-001 · ROBOTIC ARM ASSEMBLY</span>
          <span className="hw-hero__live">
            <i />
            LIVE LAB
          </span>
        </div>
        <BlueprintDraw />
        <div className="hw-hero__sheet-foot">
          <span>TOL ±0.1</span>
          <span>UNITS: MM</span>
          <span>REV C</span>
        </div>
        <span className="hw-hero__corner hw-hero__corner--tl" />
        <span className="hw-hero__corner hw-hero__corner--tr" />
        <span className="hw-hero__corner hw-hero__corner--bl" />
        <span className="hw-hero__corner hw-hero__corner--br" />
      </div>

      <div className="hw-hero__block">
        <p className="hw-hero__kicker">
          <span className="hw-hero__kicker-pulse" />
          Hardware Lab · Embedded · Robotics · CAD
        </p>
        <h1>
          {labs.hardware.name}
          <span className="hw-hero__title-accent">.</span>
        </h1>
        <p className="hw-hero__promise">{labs.hardware.promise}</p>
        <p className="hw-hero__sub">
          From circuit sketches and CAD assemblies to soldered boards, 3D-printed
          enclosures and tuned robots — designed, built and tested under one roof.
        </p>

        <div className="hw-hero__stats">
          {stats.map((s) => (
            <div key={s.label} className="hw-hero__stat">
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        <div className="hw-hero__cta">
          <Link href="/contact?need=hardware" className="btn hw-hero__cta-main">
            Start a hardware build
          </Link>
          <a href="#capabilities" className="btn btn--ghost hw-hero__cta-ghost">
            Explore capabilities
          </a>
        </div>

        <table className="title-block hw-hero__title-block">
          <tbody>
            <tr>
              <th scope="row">Drawn by</th>
              <td>Ralypto Hardware Lab</td>
            </tr>
            <tr>
              <th scope="row">Sheet</th>
              <td>1 of 1 · Rev C</td>
            </tr>
            <tr>
              <th scope="row">Scale</th>
              <td>1 : idea → working device</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
