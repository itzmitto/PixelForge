# PixelForge development

- Work in this directory with Node.js 22.18+ and npm. Install with `npm ci`.
- Use React, strict TypeScript, Tailwind and Canvas 2D. Keep runtime assets local.
- Register effects with a stable ID, a primary category, optional filter tags, a native resolution, a representative frame and a suitable mosaic width. Preserve existing IDs because favorites store them.
- Keep renderers in the matching effect-family module. Derive variation from the supplied phase and deterministic seeds. Reuse pixel primitives from `src/engine/pixels.ts` and raster shapes from `src/engine/shapes.ts`. Preserve integer raster positions and transparent frames.
- Render through `EffectCanvas` with nearest-neighbor scaling and the shared visibility-aware clock. Keep animation state out of the React render loop. The gallery skips alternating source frames and the inspector uses the full source cadence at normal speed.
- Keep filters and selection in `App`, user preferences in `state.ts`, and inspector controls local. Background, zoom and glow belong to the preview so later export can render clean native frames. Preserve keyboard access, fullscreen fallback and reduced-motion behavior.
- Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. Inspect the requested desktop, tablet and mobile widths and sample multiple phases for effect changes.
- Git operations and deployment are handled by the project owner.
