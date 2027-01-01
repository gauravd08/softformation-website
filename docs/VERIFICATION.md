# Phase 9 verification · 1 January 2027

The review used Node 24, local Next.js production builds and headless Chromium. The preview build kept indexing disabled. A separate loopback-only build used SITE_PUBLIC=true at build and runtime to check the intended public crawl policy. No DNS, hosting or live mail changes were made.

## Homepage laboratory results

| Lighthouse preset | Performance | Accessibility | Best practices | SEO | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 100 | 100 | 100 | 100 | 0.9 s | 0 | 60 ms |
| Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 0 ms |

These are the final local runs on the updated homepage. An earlier mobile run scored 97 for performance. Scores vary with browser load. They exclude hosting latency and real traffic. Total blocking time is a lab diagnostic. Real-user INP, LCP and CLS require field measurement.

## Coverage

- A clean install completed with ESLint peer dependency warnings. Lint, type checking and production compilation passed. The production npm audit reported zero known vulnerabilities at test time.
- Twelve Playwright tests cover navigation, links, preview controls, redirects, forms, the workflow example, keyboard and pointer interactions, reduced motion and WebGL fallback. The axe checks cover four templates at 375 and 1440 pixels.
- All 41 sitemap pages returned 200 in the local public build. No horizontal page overflow was detected at 320, 390, 768, 1024 or 1440 CSS pixels. The checks used emulated widths in Chromium. Physical devices and other engines remain unverified.
- Tests check each page for a single main heading, canonical URL, matching social URL, unique description, organization data, applicable breadcrumb data and response headers. The preview disallows crawling and returns noindex. The public build allows content crawling and excludes /api/ in robots.txt.
- A local mock checked recipient, reply address, rejection, retry identity and provider acceptance. Separate tests cover message retention, validation, the hidden spam field, oversized input, origin rejection and throttling. No live mail was sent.

## Before staging and launch

Obtain Phase 10 approval and agree on a protected staging host. Verify staging access controls, test real inbox receipt with a verified sender, review the historical URL inventory from Search Console, confirm legal copy and keep illustrative work labeled. Check Safari and Android devices. Follow DEPLOYMENT.md and obtain separate approval before any production change.

## Visual review

- [Desktop at 1440 pixels](desktop-full.webp)
- [Tablet at 820 pixels](tablet-full.webp)
- [Mobile at 390 pixels](mobile-full.webp)

The full-page images show the reduced-motion composition so every section is readable together. A separate motion-enabled pass tested the transition out of the hero, caption language switching, vehicle positioning, assembly, material and rotation controls and API steps. The first review exposed a back-facing stream surface, an unrelated content illustration and overflow from ambient lighting on six routes. The revised layout passed the width check across all 41 pages.
