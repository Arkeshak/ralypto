import Link from "next/link";
import { labOrder, labs, site } from "@/lib/content";
import PhoneIcon from "@/components/PhoneIcon";
import WhatsAppIcon from "@/components/WhatsAppIcon";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__wrap">
        <div className="footer__brand">
          <Link href="/" className="footer__wordmark" aria-label="Ralypto home">
            <img src="/brand/ralypto-logo-light.svg" alt="Ralypto" width={200} height={58} />
          </Link>
          <p className="footer__tagline">
            Software, creative and hardware solutions from Sri Lanka.
          </p>
        </div>
        <div className="footer__cols">
          <div>
            <h2>Labs</h2>
            {labOrder.map((id) => (
              <Link key={id} href={labs[id].path}>
                {labs[id].name}
              </Link>
            ))}
          </div>
          <div>
            <h2>Studio</h2>
            <Link href="/products">Products</Link>
            <Link href="/work">Work</Link>
            <Link href="/idea-lab">Idea Lab</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </div>
          <div>
            <h2>Talk to us</h2>
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <a
              href={`https://wa.me/${site.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="footer__contact-link footer__contact-link--whatsapp"
            >
              <WhatsAppIcon size={14} className="footer__icon--whatsapp" />
              <span>WhatsApp ({site.whatsappDisplay})</span>
            </a>
            {site.phones.map((phone) => (
              <a
                key={phone}
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="footer__contact-link"
              >
                <PhoneIcon size={14} />
                <span>{phone}</span>
              </a>
            ))}
          </div>
          <div>
            <h2>Follow</h2>
            {site.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            ))}
          </div>
        </div>
        <div className="footer__bottom">
          <p className="footer__fine">
            © {new Date().getFullYear()} Ralypto, {site.location}
          </p>
          <div className="footer__legal">
            <Link href="/policy/privacy">Privacy</Link>
            <Link href="/policy/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
