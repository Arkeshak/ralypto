"use client";

import Link from "next/link";
import { Shimmer, Pull } from "./Anim";

const HIGHLIGHTS = [
  { label: "Hardware Lab", title: "Original Devices", detail: "Built from custom PCBs & firmware" },
  { label: "Small Batch", title: "Limited Drops", detail: "Crafted & tested in Sri Lanka" },
  { label: "Direct Access", title: "Early-Bird Priority", detail: "Exclusive launch pricing & perks" },
];

/**
 * Homepage Exclusive Products Promo Section
 * Replaces the individual Chipi teaser on the homepage with a sleek showcase ad
 * inviting visitors to explore all exclusive Ralypto products on /products.
 */
export default function ProductsPromo() {
  return (
    <div className="hm-wrap hm-product">
      <p className="hm-badge">
        <i aria-hidden="true" />
        <Shimmer text="Ralypto Store · Exclusive Products" />
      </p>

      <h2 id="hm-product">View our exclusive products here.</h2>

      <p className="hm-lead">
        Discover original smart gadgets, connected devices, and limited-edition hardware engineered
        in-house at the Ralypto Hardware Lab.
      </p>

      <div className="hm-actions">
        <Pull>
          <Link href="/products" className="hm-btn hm-btn--amber">
            Explore Exclusive Products <span aria-hidden="true">›</span>
          </Link>
        </Pull>
      </div>

      <Link
        href="/products"
        className="hm-promo-stage"
        aria-label="Open the Ralypto Products Store"
      >
        <div className="hm-promo-stage__glow" aria-hidden="true" />

        <div className="hm-promo-stage__center" aria-hidden="true">
          <div className="hm-promo-orbit hm-promo-orbit--outer" />
          <div className="hm-promo-orbit hm-promo-orbit--inner" />
          <div className="hm-promo-core">
            <span className="hm-promo-core__kicker">RALYPTO HARDWARE LAB</span>
            <strong className="hm-promo-core__title">Exclusive Storefront</strong>
            <span className="hm-promo-core__pill">New Releases Inside →</span>
          </div>
        </div>

        <ul className="hm-promo-grid" aria-label="Product highlights">
          {HIGHLIGHTS.map((item) => (
            <li key={item.title} className="hm-promo-chip">
              <span>{item.label}</span>
              <strong>{item.title}</strong>
              <small>{item.detail}</small>
            </li>
          ))}
        </ul>
      </Link>
    </div>
  );
}
