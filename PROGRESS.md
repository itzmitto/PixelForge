# PixelForge VFX Engine 2.0

## Afgerond

1. **PixelFX-onderzoek.** Rendering, buffers, lokale coördinaten, deterministische variatie, simulatie en de render–inspecteer–verfijncyclus vergeleken met PixelForge. De architectuurkeuzes staan in [de auteursgids](docs/AUTHORING.md). De overgenomen PNG-encoder heeft een [MIT-licentie en bronvermelding](docs/NOTICE.md).
2. **Rendering-engine.** TypeScript-Painter, aparte kleur- en lichtbuffers, transparante compositing, lokale oorsprong, periodieke ruis, paletten en deterministische deeltjes op 120 Hz. De bestaande 40 effecten houden hun Canvas 2D-renderpad en vaste ID's.
3. **Auteursgereedschap.** `effect:new`, `effect:render`, `effect:check` en `effect:list` draaien lokaal in Node. Automatische catalogusindex, PNG-frames, contactbladen, spritesheets, JSON en optionele GIF- en MP4-export.
4. **Blue Fire.** Eén productie-effect in Fire, op 128 × 128 met een loop van 90 frames bij 30 fps. De compacte geestvlam is geselecteerd na drie visuele verfijningsrondes. De andere studies zijn al gerenderd en staan lokaal onder `records/blue-fire-studies/`. De productiebestanden staan in `records/fire/blue-fire/`.

## Gewijzigde bestanden

| Onderdeel | Bestanden |
| --- | --- |
| Engine en browser | `src/engine/painter.ts`, `src/engine/program.ts`, `src/engine/particles.ts`, `src/components/EffectCanvas.tsx` |
| Catalogus en Blue Fire | `src/effects/catalog.ts`, `src/effects/blue-fire.ts`, `src/effects/authored/fire/blue-fire.ts` |
| CLI | `tools/effects.mjs`, `tools/catalog.mjs`, `tools/blue-fire-studies.mjs`, `tools/lib/catalog.mjs`, `tools/lib/png.mjs`, `tools/lib/record.mjs`, `tools/lib/sample.mjs` |
| Configuratie en tests | `package.json`, `tsconfig.json`, `eslint.config.js`, `.gitignore`, `tests/effects.test.mts` |
| Documentatie | `README.md`, `AGENTS.md`, `docs/AUTHORING.md`, `docs/NOTICE.md`, `docs/PIXELFX-LICENSE`, `skills/pixelforge-authoring/SKILL.md`, `PROGRESS.md` |

De catalogusindex `src/effects/authored.generated.ts` wordt gegenereerd. Exports onder `records/` zijn lokaal.

## Verificatie

`npm run typecheck`, `npm run lint`, `npm test` (6 tests) en `npm run build` zijn geslaagd. `npm run effect:check -- fire/blue-fire` meldt 90 frames, 3 seconden en 3,32 ms p95. Een nieuw loop- en eenmalig effect zijn met de CLI aangemaakt en gevalideerd. In Chrome waren catalogusopname, Fire-filter, zoekfunctie, favorieten, afspelen, pauzeren en zoom bruikbaar. De inspector is op alle zes gevraagde formaten bekeken. De CLI is uitgevoerd op Node 24.

## Openstaande taken en eerstvolgende stap

De vier prioriteiten zijn voltooid. De applicatie is functioneel en er staat geen implementatiestap open. Bij hervatting is de eerstvolgende verificatiestap om de CLI ook op de minimumversie Node 22.18 te draaien. Gebruik de bestaande Blue Fire voor een controle zonder nieuwe bronbestanden:

```sh
node --version
npm ci
npm run effect:list
npm run effect:check -- fire/blue-fire
npm run effect:render -- fire/blue-fire
```

Voer daarna alleen implementatiewerk uit als deze controle een compatibiliteitsprobleem oplevert of als er een nieuw effect is gevraagd.
