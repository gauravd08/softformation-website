# Motion direction

The header keeps the original SVG. Use Plus Jakarta Sans for display type and Manrope for body text, both served locally. The canvas sits against #050812 with ice-blue highlights, outlined controls and a high-contrast primary action. Shared styles are in src/app/globals.css with the new theme in src/app/motion.css.

The sculpture projects rings with a moving twist onto a canvas. Change the form with the two arrows. Pointer movement changes inclination. Pause and reduced-motion settings keep it still. Pause rendering outside the viewport or in a hidden tab. Scroll-linked transitions move content without reducing text contrast. Verify legibility at 375, 768 and 1440 pixels.

The vehicle scene illustrates a scenario. It does not identify a client. The workflow runs locally with sample data.

The animation uses a dedicated worker in public/field.js. Browsers without offscreen canvas show a static CSS fallback. Keep the main heading immediately visible.
