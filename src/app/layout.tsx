import localFont from "next/font/local";
import { Menu } from "@/controls";
const sans = localFont({
  src: "../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--inter",
});
const mono = localFont({
  src: "../../node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--space",
});
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { origin, email, nav } from "@/site";
import "./globals.css";
import "./motion.css";
export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "Softformation | AI & Software Engineering",
    template: "%s | Softformation",
  },
  description:
    "AI agents, business automation, SaaS engineering and connected systems built by Softformation.",
  openGraph: { siteName: "Softformation", images: ["/brand/og-cover.jpg"] },
  twitter: { card: "summary_large_image" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  const links = nav.map((n) => (
    <Link key={n} href={"/" + n.toLowerCase()}>
      {n === "Work" ? "Projects" : n}
    </Link>
  ));
  return (
    <html lang="en" className={[sans.variable, mono.variable].join(" ")}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header>
          <div className="wrap flex items-center justify-between">
            <Link href="/">
              <Image
                src="/brand/Logo-V1.svg"
                alt="Softformation"
                width={159}
                height={52}
                unoptimized
              />
            </Link>
            <nav className="hidden gap-8 lg:flex">{links}</nav>
            <Link href="/contact" className="btn small">
              Start a project <ArrowUpRight />
            </Link>
            <Menu>{links}</Menu>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer>
          <div className="wrap">
            <div
              id="contact"
              className="flex flex-wrap justify-between gap-6 items-center"
            >
              <h2>What should we build?</h2>
              <Link className="btn" href="/contact">
                Start a conversation <ArrowUpRight />
              </Link>
            </div>
            <div className="grid gap-8 sm:grid-cols-3">
              <div>
                <a href={"mailto:" + email}>{email}</a>
                <p>
                  Sector 63, Phase 9<br />
                  Mohali, Punjab 160062, India
                </p>
              </div>
              <div>{links}</div>
              <div>
                {[
                  "technologies",
                  "engagement-models",
                  "privacy",
                  "terms",
                  "cookies",
                  "sitemap.xml",
                ].map((k) => (
                  <a key={k} className="capitalize" href={"/" + k}>
                    {k.replace("-", " ")}
                  </a>
                ))}
              </div>
            </div>
            © {new Date().getFullYear()} Softformation
          </div>
        </footer>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Softformation",
              url: origin,
              logo: origin + "/brand/Logo-V1.svg",
              email,
            }),
          }}
        />
      </body>
    </html>
  );
}
