# Softformation

Use Node 24 and npm ci, then npm run dev. The preview defaults to noindex. Never expose credentials. See AGENTS.md for review rules.

## Review

See [desktop](docs/homepage.webp) and [mobile](docs/mobile.jpg). Review the [deployment checklist](docs/DEPLOYMENT.md) before enabling sending or public indexing. Set INQUIRY_ORIGIN to the exact browser origin for local form tests.

Use npx playwright install chromium once. Run npm run lint, npm run typecheck, npm run build and npm test. The tests start a local server with email disabled. Use a clean build with SITE_PUBLIC unset.

Local Chromium review on December 31, 2026 covered 41 HTML routes. Five Playwright tests passed. Four page templates were scanned with axe at two widths. A separate local public-mode mobile Lighthouse run on the homepage scored 97 performance and 100 accessibility, best practices and SEO. LCP was 1.8 seconds and CLS was zero. These are lab observations. Real-user INP and actual mailbox delivery remain unverified.
