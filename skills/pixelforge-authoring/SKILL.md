---
name: pixelforge-authoring
description: Design, render, visually refine and validate original pixel-art spells for PixelForge.
---

# PixelForge spell authoring

Read [docs/AUTHORING.md](../../docs/AUTHORING.md) and check `npm run effect:list` before choosing an ID. Describe the intended silhouette, motion and focal point. Pick a native resolution that leaves room for the full travel of sparks, smoke and light. Choose an integer local origin.

From the project directory:

```sh
npm run effect:new -- fire/spirit-wisp --loop
npm run effect:render -- fire/spirit-wisp --gif
npm run effect:check -- fire/spirit-wisp
```

Author the default-exported effect in `src/effects/authored/`. Use the shared Painter, seeded variation and separate back/front drawing. Use periodic motion for loops and fixed-step particle simulation when sparks or debris need inertia and collisions. Make an original composition. Build a clear silhouette with a dark-to-bright hue-shifted ramp and reserve the brightest pixels for the focal point. For one-shots, stage anticipation, release, impact and dissipation. Let the final frame clear.

Render a baseline and complete at least **three visual render–inspect–refine iterations** for every major new effect. Open actual contact sheets at native and enlarged size, watch the motion, select one visual problem per round and re-render after addressing it. Save alternative recordings in `records/`. TypeScript and ESLint passing supply no evidence of visual quality.

Check determinism, margins, seam or transparent ending. Open the chosen effect in the gallery and inspector. Report what you changed visually and link the finished previews.
