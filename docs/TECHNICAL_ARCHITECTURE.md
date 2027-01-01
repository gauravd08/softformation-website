# Architecture

App Router pre-renders registered marketing routes. Server components supply markup to small client controls for navigation, filters, inquiry, consent and the example. The example runs on local state and calls no model.
POST /api/inquiry checks the configured origin, caps body size, validates fields with Zod and rejects honeypot submissions. A short-lived in-memory counter limits attempts to five per ten minutes. Limits reset on restart. Use shared edge controls before scaling horizontally. Resend is the proposed transport. A provider ID establishes acceptance only. Verify downstream delivery separately.

## Rendering

The hero uses Three.js and custom GLSL. A folded mesh uses screen-space derivatives for reflections. GPU point sprites travel along the same surface. An OffscreenCanvas worker handles continuous drawing where supported. The direct renderer handles reduced motion on arrival and browsers without worker rendering. Rendering stops offscreen and when the tab is hidden. Canvas resolution is capped at 1920 by 1400 with a maximum 1.35 pixel ratio.

GSAP ScrollTrigger coordinates the heading, connecting path and diagrams. Lenis smooths wheel input on fine pointers. Motion moves the vehicle between simulated observations. The BLE viewer loads React Three Fiber and Drei near the viewport and requests frames only during a change. The product fallback is an SVG diagram. Reduced motion preserves the controls and removes scroll choreography.

Shared route metadata and server-rendered content remain independent of these scenes. See DESIGN_SYSTEM.md for the boundaries of the simulated examples.

The AI portrait loads on intersection. Blender 4.3 exports the original mesh with docs/head.py. The checked-in GLB was then compressed with glTF Transform meshopt at 14-bit position precision. The shader reconstructs illumination from normals and viewing direction. Two folded surfaces drive 15,500 neural samples and 96 curved signal paths. The WebGL renderer stops drawing offscreen, caps resolution and releases resources on unmount. A WebP still covers unsupported devices and full-page capture. The surrounding buttons and approval simulation remain usable without WebGL.
