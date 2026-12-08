# PixelForge

PixelForge is een lokale pixel-art-VFX-studio voor gameontwikkelaars en pixel-artists. Naast de 40 oorspronkelijke effecten bevat PixelForge Blue Fire in een thematische mozaïekgalerij. Canvas 2D tekent ieder effect lokaal als een transparante pixelanimatie.

## Lokaal starten

Gebruik Node.js 22.18 of nieuwer met npm. Voer vanuit de projectmap uit:

```sh
npm ci
npm run dev
```

Open [PixelForge op localhost](http://127.0.0.1:5173/). npm haalt bij de installatie de afhankelijkheden op. Tijdens gebruik laadt de app renderers, pictogrammen en lettertypen lokaal. Favorieten en het gekozen thema worden in de browser opgeslagen.

## Effectbibliotheek

| Categorie | Effecten |
| --- | --- |
| Fire | Fireball, Fire Tornado, Firestorm, Flame Pillar, Fire Breath, Meteor, Flame Wave, Inferno, Blue Fire |
| Lightning | Lightning Strike, Chain Lightning, Electric Orb, Thunderstorm, Lightning Beam |
| Ice | Frost Nova, Ice Shards, Blizzard, Ice Spike, Frozen Orb |
| Water | Water Blast, Water Vortex, Tidal Wave, Aqua Beam |
| Earth | Earthquake, Rock Spike, Rock Barrage, Sandstorm |
| Wind | Wind Slash, Tornado, Air Burst |
| Arcane | Arcane Blast, Magic Missile, Mana Explosion, Arcane Circle |
| Shadow | Shadow Portal, Dark Slash, Void Explosion |
| Holy | Divine Beam, Holy Explosion |
| Explosions | Explosion, Ground Explosion |

Een effect kan via tags in meerdere filters verschijnen. De Wind-filter toont bijvoorbeeld ook Fire Tornado. De galerij groepeert de effecten op hun hoofdcategorie. Gebruik `Ctrl+K` of `⌘K` om te zoeken. Op smalle schermen schuift de categorieënrij horizontaal binnen de navigatie.

## Inspector

Open een effect om het te bekijken met afspeelbediening, snelheid, zoom, achtergrond en optionele gloed. De inspector toont de native resolutie, animatieduur, het aantal frames en de afspeelfrequentie op basis van 30 bronframes per seconde. Het transparante schaakbord is een weergaveachtergrond. Volledig scherm gebruikt de Fullscreen API waar beschikbaar en vult anders het browservenster. Met Escape sluit je de vergrote weergave.

## Architectuur

| Locatie | Verantwoordelijkheid |
| --- | --- |
| `src/effects/catalog.ts` | Stabiele effect-ID’s, hoofdcategorieën, tags, native afmetingen, duur, palet, representatieve frames en kaartbreedtes |
| `src/effects/` | Deterministische renderers per effectfamilie voor vuur, energie, ijs, water, aarde, wind en magie |
| `src/engine/pixels.ts` | Gehele pixelcoördinaten, seeded variatie, eenvoudige rasterprimitieven en het renderen van precies één frame |
| `src/engine/shapes.ts` | Gedeelde vormen voor facetten, bogen, rook, vonken, brokstukken en runen |
| `src/engine/painter.ts` en `program.ts` | Lokale Painter, kleur- en lichtbuffers, compositing en deterministisch zoeken |
| `src/engine/particles.ts` | Deeltjes met vaste tijdstappen, botsingen, rook en vuur |
| `src/engine/playback.ts` | Een gedeelde animatieklok met IntersectionObserver en pauzeren in verborgen tabbladen |
| `src/components/` | Galerij, canvasadapter, inspector en pictogrammen |
| `src/App.tsx` en `src/state.ts` | Navigatie, filters, selectie, opslag en voorkeur voor minder beweging |

Effectrenderers krijgen een pixelcontext, een genormaliseerde fase, een palet en een canvasresolutie. De beschikbare resoluties zijn 64 × 64, 96 × 96, 128 × 128, 192 × 192 en 256 × 128. Voor enkele oorspronkelijke composities plaatst `fitArt` de artboard-coördinaten op hele pixels van het nieuwe canvas. CSS schaalt de resultaten met nearest-neighbor. De galerij toont elk tweede animatieframe (15 updates per seconde bij ononderbroken afspelen), terwijl de inspector bij normale snelheid de volledige bronreeks gebruikt. Zodra een preview buiten beeld raakt, stopt het tekenen en blijft zijn afspeelpositie behouden. Achter een geopende inspector staat de galerij stil. De systeemvoorkeur voor minder beweging zet automatisch afspelen standaard uit.

Achtergrond, zoom en gloed in de inspector zijn aparte weergave-instellingen. De lokale CLI exporteert transparante frames, spritesheets en timingmetadata. Sprite Export staat als geplande functie in de navigatie.

## Nieuwe spreuk maken

```sh
npm run effect:list
npm run effect:new -- fire/spirit-wisp --loop
npm run effect:render -- fire/spirit-wisp --gif --mp4
npm run effect:check -- fire/spirit-wisp
```

Bewerk `src/effects/authored/fire/spirit-wisp.ts`. Open na iedere render het contactblad in `records/fire/spirit-wisp/` en beoordeel de beweging. Voer voor een belangrijk nieuw effect minimaal drie visuele verfijningsrondes uit. De catalogus neemt nieuwe effectmodules automatisch op. Laat `--loop` weg voor een eenmalig effect. FFmpeg levert de optionele GIF- en MP4-bestanden.

Zie de [auteursdocumentatie](docs/AUTHORING.md), de [PixelForge-skill](skills/pixelforge-authoring/SKILL.md) en de [attributie](docs/NOTICE.md).

## Ontwikkelen en controleren

| Commando | Controle |
| --- | --- |
| `npm run typecheck` | TypeScript in strict mode |
| `npm run lint` | ESLint en React Hooks-regels |
| `npm test` | Catalogus, determinisme, rastercoördinaten voor elk frame, filters en afspeeltiming |
| `npm run build` | Typecontrole en productiebundel in `dist/` |
| `npm run preview` | Productiebundel lokaal openen na de build |

Controleer wijzigingen aan de galerij en inspector in de browser op 1920 × 1080, 1440 × 1000, 1280 × 800, 768 × 1024, 390 × 844 en 320 × 720. Bekijk naast representatieve frames ook opbouw, piekmoment en uitdoving. Controleer bij afspeelwijzigingen of een canvas buiten beeld stopt, na terugscrollen verdergaat en of de voorkeur voor minder beweging werkt.
