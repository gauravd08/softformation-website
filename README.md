# Softformation

Use Node 24 and npm ci, then npm run dev. The preview defaults to noindex. Never expose credentials. See AGENTS.md for review rules.

## Review

See [neural portrait](docs/intelligence.webp), [vehicle tracking](docs/vehicle.webp), [desktop](docs/homepage.webp), [mobile](docs/mobile.jpg) and the [full-page captures](docs/VERIFICATION.md). Review the [deployment checklist](docs/DEPLOYMENT.md) before enabling sending or public indexing. Set INQUIRY_ORIGIN to the exact browser origin for local form tests.

Use npx playwright install chromium once. Run npm run lint, npm run typecheck, npm run build and npm test. The tests start a local server with email disabled. Use a clean build with SITE_PUBLIC unset.

Local Chromium review on January 1, 2027 covered 50 HTML routes. Fourteen Playwright tests passed. Four page templates were scanned with axe at two widths. See the [Phase 9 verification report](docs/VERIFICATION.md). Real-user performance and actual mailbox delivery remain unverified.

The homepage loads Three.js on demand. Browsers with OffscreenCanvas can render in a dedicated worker. A still render is available when WebGL is unavailable. See [the design notes](docs/DESIGN_SYSTEM.md) for interaction and fallback requirements.

To check motion, scroll through the homepage without clicking. Visible scenes should advance automatically unless reduced motion is enabled or you paused the scene.
