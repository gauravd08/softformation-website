# Architecture

App Router pre-renders registered marketing routes. Server components supply markup to small client controls for navigation, filters, inquiry, consent and the example. The example runs on local state and calls no model.
POST /api/inquiry checks the configured origin, caps body size, validates fields with Zod and rejects honeypot submissions. A short-lived in-memory counter limits attempts to five per ten minutes. Limits reset on restart. Use shared edge controls before scaling horizontally. Resend is the proposed transport. A provider ID establishes acceptance only. Verify downstream delivery separately.

## Rendering

The hero uses Three.js and custom GLSL. The shader calculates an orbital horizon, cloud cover, city lights and atmospheric scattering. GPU point sprites trace relay paths. An OffscreenCanvas worker handles continuous drawing where supported. The direct renderer handles reduced motion on arrival and browsers without worker rendering. Rendering stops offscreen and when the tab is hidden. Canvas resolution is capped at 1920 by 1400 with a maximum 1.35 pixel ratio.

GSAP ScrollTrigger coordinates the heading, connecting path and diagrams. Lenis smooths wheel input on fine pointers. Motion moves the vehicle between simulated observations. The BLE viewer loads React Three Fiber and Drei near the viewport and requests frames only during a change. The product fallback is an SVG diagram. Reduced motion preserves the controls and removes scroll choreography.

Shared route metadata and server-rendered content remain independent of these scenes. See DESIGN_SYSTEM.md for the boundaries of the simulated examples.

The AI portrait loads on intersection. A generated portrait texture is lit in a shader. The neural view replaces this fixed portrait with independent 3D geometry. Only the brain rotates. Two folded surfaces drive 15,500 neural samples and 96 curved signal paths. The WebGL renderer stops drawing offscreen, caps resolution and releases resources on unmount. A WebP still covers unsupported devices and full-page capture. The surrounding buttons and approval simulation remain usable without WebGL.

The tracking simulation uses a procedural coupe with spline-based body panels, rotating wheels and a moving perspective camera. The workshop repeats architectural details and wheel spokes through instanced meshes. A reflected model below the translucent floor shares geometry with the vehicle. The scene loads near the viewport and stops drawing at rest. The camera moves in response to route controls. Reduced motion jumps to each stop. All coordinates and signals are simulated.

The usePlayback hook in src/playback.tsx combines intersection, page visibility and motion preference with a per-scene timer. Selecting a step gives the reader extra time before playback resumes.
