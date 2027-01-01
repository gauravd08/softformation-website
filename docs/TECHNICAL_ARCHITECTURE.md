# Architecture

App Router pre-renders registered marketing routes. Server components supply markup to small client controls for navigation, filters, inquiry, consent and the example. The example runs on local state and calls no model.
POST /api/inquiry checks the configured origin, caps body size, validates fields with Zod and rejects honeypot submissions. A short-lived in-memory counter limits attempts to five per ten minutes. Limits reset on restart. Use shared edge controls before scaling horizontally. Resend is the proposed transport. A provider ID establishes acceptance only. Verify downstream delivery separately.

## Rendering

The client sends view size, visibility, play state and rotation deltas to a Three.js renderer. The worker owns the WebGL context when offscreen transfer is supported. Other browsers can use the same model directly. Pause drawing outside the viewport and when the tab is hidden. Cap the drawing buffer at 1080 pixels per side. The route-specific line graphics render as static SVG without client dependencies. No third-party scene or font CDN is required.

When reduced motion is enabled on arrival, use the direct renderer to present the static first frame. Users can still change the form, rotate the object manually or choose to start playback. For context loss, preserve access to the example text and destination while displaying the poster.
