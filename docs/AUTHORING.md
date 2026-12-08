# Originele spreuken maken in PixelForge

Gebruik Node.js 22.18 of nieuwer. Kies een bestaande hoofdcategorie uit `npm run effect:list` en een unieke, blijvende ID. Favorieten gebruiken die ID.

```sh
npm ci
npm run effect:list
npm run effect:new -- fire/spirit-wisp --loop
npm run effect:render -- fire/spirit-wisp
npm run effect:check -- fire/spirit-wisp
npm run dev
```

Laat `--loop` weg voor een eenmalige animatie. Het commando maakt een werkend TypeScript-bestand in `src/effects/authored/fire/spirit-wisp.ts`. Gebruik `npm run effect:render -- fire/blue-fire --gif --mp4` om de bestaande Blue Fire te renderen. FFmpeg is alleen vereist voor de optionele video's. `--all` neemt elk bronframe in het contactblad op.

Onder `records/<categorie>/<id>/` staan `frames/` met transparante PNG's op native resolutie, `contact.png` met 2× opgeschaalde pixels op een donkere ondergrond, `sprites.png` met transparante frames en `sprites.json` met frameposities, timing en oorsprong. GIF en MP4 staan in dezelfde map. PNG bewaart de volledige alfa van rook en licht. GIF heeft binaire transparantie en MP4 wordt als videovoorbeeld zonder alfakanaal weggeschreven. De map `records/` wordt genegeerd door Git.

## Ontwerp en timing

1. Beschrijf het silhouet, het gedrag en het brandpunt in één zin. Schets varianten met een andere massa, richting en timing. Kies een vorm die ook op 1× leesbaar is.
2. Begin met 64 × 64 of 96 × 96 voor motes en korte effecten. Gebruik 128 × 128 voor gelaagde spreuken en grotere artboards voor brede slagen of lange bewegingen. Laat marge voor afzonderlijke deeltjes en licht. Kies een gehele oorsprong, bijvoorbeeld de grond onder de vlam.
3. Bouw het silhouet uit grote, aaneengesloten pixelgroepen. Voeg kleinere uitstulpingen en negatieve ruimte toe rond de beweging. Gebruik gescheiden schaduw-, midden- en highlightlagen. Reserveer de lichtste kleur voor het brandpunt. Geef rook enkele transparante volumes en houd additief licht lokaal.
4. Ontwerp eenmalige spreuken met anticipatie, een korte release, een helder impactframe en een langere uitdoving. Laat de laatste bronframe én het eindtijdstip volledig transparant. Verdeel bij een loop de deeltjes over overlappende levenscycli en laat hun alfa vóór iedere herstart naar nul gaan. Gebruik periodieke ruis voor golving en vormverandering.
5. Voer voor elk belangrijk nieuw effect **minimaal drie render–inspecteer–verfijnrondes** uit. Render een eerste versie, open het daadwerkelijke contactblad op 1× en 2×, noteer het opvallendste probleem, pas de code aan en render opnieuw. Bewaar snapshots onder `records/`. Loop alle fasen na, bekijk aangrenzende frames rond impact en loopovergang en speel een animatievoorbeeld af. Vergelijk varianten op dezelfde schaal. TypeScript, ESLint en automatische controles beoordelen geen visuele kwaliteit.
6. Valideer de gekozen versie met `effect:check` en controleer de galerieminiatuur en inspector. Gebruik de representatieve frame-index voor een heldere compositie en kies de mozaïekbreedte die de beweging leesbaar houdt.

## TypeScript-contract

Exporteer een `AuthoredEffect` als default export uit `src/effects/authored/<categorie>/<id>.ts`. Stel `id`, naam, primaire categorie, tags, beschrijving, native `size`, `origin`, `seed`, `span`, `frames`, `poster`, `loop`, palet en `program` in. De catalogusgenerator scant deze modules en schrijft statische imports voor de browser en Node. De npm-commando's genereren de index automatisch. Start `npm run dev` opnieuw als je handmatig een module hebt toegevoegd terwijl de server draaide.

- `program.draw(p, phase, layer, palette, seed)` rendert een willekeurige fase direct. Teken op `back` of `front`; beide lagen krijgen een afzonderlijke aanroep. Het voorbeeld gebruikt alleen `front`.
- `program.create(seed)` levert `step(dt)` en `draw` voor een simulatie. De engine simuleert vier vaste stappen per 30 fps-frame en speelt bij achterwaarts zoeken opnieuw vanaf de seed. Houd tekenen vrij van mutaties en roep geen willekeurige functie uit de tekenstap aan die de simulatietoestand verandert.
- `Painter` biedt lokale pixels, lijnen, polygonen, ellipsen, bron-over-transparantie en additief licht. Vormprimitieven rasteriseren subpixelinvoer. Directe `plot`- en `add`-aanroepen verwachten gehele rastercoördinaten.
- Gebruik `seeded`, `periodic`, `ink` en `ramp` uit `painter.ts`. `ramp` interpoleert een palet of kiest de dichtstbijzijnde paletstap. `Particles` heeft snelheden in pixels per seconde, optionele zwaartekracht, luchtweerstand, levensduur, een grondvlak en vering. Vuurdeeltjes kunnen na afloop overgaan in rook.
- Het valideercommando vergelijkt uitvoer voor voorwaarts afspelen en achterwaarts zoeken, controleert duur, grenzen en transparantie en vergelijkt de loopovergang met gewone frameverschillen. Het meet p95 tegen het budget van één 30 fps-frame. Dit is een lokale meting. Oudere renderers kunnen door hun oorspronkelijke compositie een melding krijgen over clipping, loop of het einde.

## Technische inspiratie

[PixelFX](https://github.com/patch-gg/pixelfx) gebruikt een scheiding tussen kleur en additief licht, een lokale Painter, tijdgestuurde loops en gesimuleerde eenmalige effecten. Het onderzochte `sim.js` bouwt voort op [Hugo Duprez’ Sprite Fusion VFX](https://www.spritefusion.com/pixel-art-vfx). PixelFX gebruikt voor effecten metadata naast teken- of simulatiecode en rendert buiten de browser een contactblad dat auteurs tussen iteraties bekijken.

PixelForge had al deterministische fase-renderers, gehele Canvas 2D-rechthoeken en een zichtbaarheidsgestuurde klok. Die functies dragen de bestaande collectie. De nieuwe engine deelt een software-rasterizer tussen browser en CLI, bewaart kleur als premultiplied RGBA en houdt additieve RGB apart. Stateful effecten gebruiken een vaste stap van 1/120 seconde. De sprite-export mengt licht in de transparante RGBA-uitvoer; licht en kleur blijven apart beschikbaar in de rasterizer.

De PNG-encoder is overgenomen uit PixelFX en valt onder de meegeleverde MIT-licentie. Het overige nieuwe effect- en enginewerk is in PixelForge geschreven. [Licentie](PIXELFX-LICENSE) · [Attributie](NOTICE.md)

## Blue Fire-studies

De concepten zijn A (compacte geestvlam), B (hoge arcane krul) en C (brede bovennatuurlijke inferno). De lokale contactbladen staan in `records/blue-fire-studies/round-0/` tot en met `round-3/`. Iedere ronde bevat twaalf fasen per ontwerp.

| Ronde | A | B | C |
| --- | --- | --- | --- |
| 1 | Voet verbreed en zijtongen dichter bij de kern gezet | Tweede tong ingekort voor een duidelijkere hoofdkrul | Symmetrie aan de voet doorbroken |
| 2 | Kleine vierde tong toegevoegd en de witte kern verkleind | Tegengesteld krullende tong gaf het silhouet open ruimte | De hoge zijtong verplaatst en de rooklagen versterkt |
| 3 | Langer, steviger hoofdsilhouet met een kleine cyan keten van zijtongen | Open krul verder vrijgemaakt en palet koeler gemaakt | Brede massa behouden, vonkendichtheid teruggebracht |

A ging naar de catalogus omdat het brandpunt op 1× het best leesbaar blijft en de losse sintels een eigen ritme houden. `node tools/blue-fire-studies.mjs` rendert de drie eindversies opnieuw. De drie eerdere reeksen zijn lokale snapshots van de toenmalige rastercode.
