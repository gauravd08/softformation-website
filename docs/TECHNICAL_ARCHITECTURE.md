# Architecture

App Router pre-renders registered marketing routes. Server components supply markup to small client controls for navigation, filters, inquiry, consent and the example. The example runs on local state and calls no model.
POST /api/inquiry checks the configured origin, caps body size, validates fields with Zod and rejects honeypot submissions. A short-lived in-memory counter limits attempts to five per ten minutes. Limits reset on restart. Use shared edge controls before scaling horizontally. Resend is the proposed transport. A provider ID establishes acceptance only. Verify downstream delivery separately.
