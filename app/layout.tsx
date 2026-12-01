import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import LabCursor from "@/components/LabCursor";
import RevealOnScroll from "@/components/RevealOnScroll";
import Chapters from "@/components/Chapters";
import SmoothScroll from "@/components/SmoothScroll";
import Chipi from "@/components/Chipi";
import { site } from "@/lib/content";
import "@fontsource-variable/figtree";
import "@fontsource-variable/sora";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/barlow-semi-condensed/500.css";
import "@fontsource/barlow-semi-condensed/600.css";
import "@fontsource/barlow-semi-condensed/700.css";
import "@/styles/base.css";
import "@/styles/home.css";
import "@/styles/software.css";
import "@/styles/creative.css";
import "@/styles/hardware.css";
import "@/styles/pages.css";
import "@/styles/extras.css";
import "@/styles/showcase.css";
import "@/styles/structure.css";
import "@/styles/type.css";
import "@/styles/products.css";
import "@/styles/home-simple.css";
import "@/styles/nav-dropdown.css";
import "@/styles/yuyk-motion.css";
import "@/styles/pro.css";
import "@/styles/chipi.css";
import "@/styles/home-new.css";
import "@/styles/mobile.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.ralypto.tech"),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.intro,
  keywords: [
    "Ralypto",
    "Arkeshkar prashanthkumar",
    "Arkeshak",
    "Founder of Ralypto",
    "Ralypto Founder",
    "Arkeshkar prashanthkumar Ralypto",
    "Software Lead",
    "Software Studio Sri Lanka",
    "Creative Studio",
    "Hardware Lab",
  ],
  authors: [
    {
      name: "Arkeshkar prashanthkumar",
      url: "https://www.linkedin.com/in/arkeshak",
    },
  ],
  creator: "Arkeshkar prashanthkumar",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/icon.svg", type: "image/svg+xml" },
      { url: "/brand/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/brand/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
  },
  openGraph: {
    title: "Ralypto | We Code It, Design It, and Build It",
    description:
      "Software, creative and hardware solutions from Sri Lanka. Full-stack software engineering, brand identity & motion, and custom hardware engineering.",
    url: "https://www.ralypto.tech",
    siteName: "Ralypto",
    images: [
      {
        url: "https://www.ralypto.tech/og-image.jpg",
        secureUrl: "https://www.ralypto.tech/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Ralypto — Software, Creative and Hardware Studio",
        type: "image/jpeg",
      },
      {
        url: "https://www.ralypto.tech/og-image.png",
        secureUrl: "https://www.ralypto.tech/og-image.png",
        width: 1200,
        height: 630,
        alt: "Ralypto — Software, Creative and Hardware Studio",
        type: "image/png",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ralypto | We Code It, Design It, and Build It",
    description:
      "Software, creative and hardware solutions from Sri Lanka. Full-stack software engineering, brand identity & motion, and custom hardware engineering.",
    site: "@ralypto_",
    creator: "@arkeshak",
    images: [
      {
        url: "https://www.ralypto.tech/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Ralypto — Software, Creative and Hardware Studio",
      },
    ],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.ralypto.tech/#organization",
      name: "Ralypto",
      url: "https://www.ralypto.tech",
      logo: "https://www.ralypto.tech/brand/icon-512.png",
      description: site.intro,
      sameAs: [
        "https://www.linkedin.com/company/ralypto/",
        "https://www.instagram.com/ralypto_",
        "https://www.tiktok.com/@ralypto4",
        "https://www.facebook.com/share/14ysUgcxJKP/",
      ],
      founder: [
        {
          "@type": "Person",
          "@id": "https://www.ralypto.tech/#arkeshkar",
          name: "Arkeshkar prashanthkumar",
          alternateName: ["Arkeshak", "Arkeshkar"],
          jobTitle: "Founder & Lead",
          url: "https://www.ralypto.tech/about",
          sameAs: [
            "https://www.linkedin.com/in/arkeshak",
            "https://github.com/Arkeshak",
          ],
        },
      ],
    },
    {
      "@type": "Person",
      "@id": "https://www.ralypto.tech/#arkeshkar",
      name: "Arkeshkar prashanthkumar",
      alternateName: ["Arkeshak", "Arkeshkar"],
      jobTitle: "Founder & Lead",
      description:
        "Founder and Lead of Ralypto. Software architect, creative designer, and hardware engineer building web platforms, ERP systems, brand identities, and embedded machines.",
      worksFor: {
        "@id": "https://www.ralypto.tech/#organization",
      },
      url: "https://www.ralypto.tech/about",
      sameAs: [
        "https://www.linkedin.com/in/arkeshak",
        "https://github.com/Arkeshak",
      ],
      knowsAbout: [
        "Software Engineering",
        "Full-Stack Web Development",
        "Cloud Platforms",
        "ERP Systems",
        "Next.js",
        "TypeScript",
        "AI Agents",
        "Brand & Creative Direction",
        "Embedded Systems & Hardware",
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <LabCursor />
        <RevealOnScroll />
        <Chapters />
        <SmoothScroll />
        <Chipi />
      </body>
    </html>
  );
}
