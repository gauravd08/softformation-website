# Phase 9 verification · 1 January 2027

The review used Node 24, local Next.js production builds and headless Chromium. The preview build kept indexing disabled. A separate loopback-only build used SITE_PUBLIC=true at build and runtime to check the intended public crawl policy. No DNS, hosting or live mail changes were made.

## Orbital homepage laboratory results

| Lighthouse preset | Performance | Accessibility | Best practices | SEO | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 94 | 100 | 100 | 100 | 1.3 s | 0 | 270 ms |
| Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0 | 40 ms |

The table shows the isolated run after deferring mobile scroll code and limiting the canvas pixel ratio. Scores vary with browser load. They exclude hosting latency and real traffic. Total blocking time is a lab diagnostic. Real-user INP, LCP and CLS require field measurement.

## Coverage

- Lint, type checking and production compilation passed.
- Fifteen Playwright tests cover hands-free playback, pause and resume, navigation, links, preview controls, redirects, forms, the workflow example, keyboard and pointer interactions, reduced motion and WebGL fallback. The axe checks cover four templates at 375 and 1440 pixels.
- All 50 sitemap pages returned 200 in the local public build. No horizontal page overflow was detected at 320, 390, 768, 1024 or 1440 CSS pixels. The checks used emulated widths in Chromium. Physical devices and other engines remain unverified.
- Tests check each page for a single main heading, canonical URL, matching social URL, unique description, organization data, applicable breadcrumb data and response headers. The preview disallows crawling and returns noindex. The public build allows content crawling and excludes /api/ in robots.txt.
- A local mock checked recipient, reply address, rejection, retry identity and provider acceptance. Separate tests cover message retention, validation, the hidden spam field, oversized input, origin rejection and throttling. No live mail was sent.

## Before staging and launch

Obtain Phase 10 approval and agree on a protected staging host. Verify staging access controls, test real inbox receipt with a verified sender, review the historical URL inventory from Search Console, confirm legal copy and keep illustrative work labeled. Check Safari and Android devices. Follow DEPLOYMENT.md and obtain separate approval before any production change.

## Visual review

- [Desktop at 1440 pixels](desktop-full.webp)
- [Tablet at 820 pixels](tablet-full.webp)
- [Mobile at 390 pixels](mobile-full.webp)

The full-page images show the reduced-motion composition so every section is readable together. A separate motion-enabled pass tested the transition out of the hero, caption language switching, vehicle positioning, assembly, material and rotation controls and API steps. Additional checks covered agent handoffs, approval, the neural camera and a simulated canary failure. The redesigned tracking scene was checked at all three stops. The first pass revealed an obstructing wall during the camera move. Moving it outside the camera path kept the car visible.

The internal-page review covered services, industries, work, publishing, vehicle location, AI agents, cloud delivery, contact, about, insights and privacy at 390, 820 and 1440 pixels. A browser test checks filtering, a publishing step, the prefilled inquiry topic and focus-based illustration selection. All contact tests use a local provider mock or exercise validation. The review environment has no verified sender configuration or physical test device.
