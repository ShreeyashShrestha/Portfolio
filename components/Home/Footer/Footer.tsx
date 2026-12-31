import Link from "next/link";
import {
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaLinkedin,
} from "react-icons/fa";

const footerLinks = [
  { label: "Home", href: "/#home" },
  { label: "Work", href: "/work" },
  { label: "Services", href: "/#services" },
  { label: "Resume", href: "/#resume" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact", href: "/#contact" },
];

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid w-[90%] max-w-6xl gap-8 py-10 sm:py-12 md:grid-cols-[1.4fr_1fr_1fr] md:items-start">
        <div>
          <Link
            href="/"
            className="rounded-sm text-lg font-bold text-card-foreground transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            Shreeyash Shrestha
          </Link>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            BCS(Hons) student at IIMS College specialized in data science.
            Trained in data engineering with AI at dlytica academy and ethical
            hacking at boardway infosis, experienced in full-stack web
            development,
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <h2 className="text-sm font-semibold text-card-foreground">Explore</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3 md:grid-cols-2">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-brand focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-card-foreground">Let&apos;s connect</h2>
          <a
            href="mailto:shreeyashofficialpc1@gmail.com"
            className="mt-3 inline-block break-all text-sm text-muted-foreground transition-colors hover:text-brand focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            shreeyashofficialpc1@gmail.com
          </a>
          <div className="mt-4 flex items-center gap-3">
            <a
              href="https://github.com/ShreeyashShrestha"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub (opens in a new tab)"
              className="rounded-full bg-action-muted p-2.5 text-foreground transition-colors hover:bg-black hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <FaGithub aria-hidden="true" className="h-5 w-5" />
            </a>
            <a
              href="https://www.linkedin.com/in/shreeyash-shrestha-169a67367/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn (opens in a new tab)"
              className="rounded-full bg-action-muted p-2.5 text-foreground transition-colors hover:bg-blue-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <FaLinkedin aria-hidden="true" className="h-5 w-5" />
            </a>
            <a
              href="https://www.facebook.com/shreeyash.shrestha.7/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook (opens in a new tab)"
              className="rounded-full bg-action-muted p-2.5 text-foreground transition-colors hover:bg-blue-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <FaFacebook aria-hidden="true" className="h-5 w-5" />
            </a>
            <a
              href="https://www.instagram.com/shreeyashshresthaa/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram (opens in a new tab)"
              className="rounded-full bg-action-muted p-2.5 text-foreground transition-colors hover:bg-pink-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <FaInstagram aria-hidden="true" className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-border">
        <p className="mx-auto w-[90%] max-w-6xl py-4 text-center text-xs text-muted-foreground sm:text-left">
          © {new Date().getFullYear()} Shreeyash Shrestha. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
