# PixelForge

PixelForge is een lokale pixel-art-VFX-studio voor gameontwikkelaars en pixel-artists. Fase 2 bevat 40 originele spreukeffecten in een thematische mozaïekgalerij. Canvas 2D tekent ieder effect lokaal als een transparante pixelanimatie.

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
| Fire | Fireball, Fire Tornado, Firestorm, Flame Pillar, Fire Breath, Meteor, Flame Wave, Inferno |
| Lightning | Lightning Strike, Chain Lightning, Electric Orb, Thunderstorm, Lightning Beam |
| Ice | Frost Nova, Ice Shards, Blizzard, Ice Spike, Frozen Orb |
| Water | Water Blast, Water Vortex, Tidal Wave, Aqua Beam |
| Earth | Earthquake, Rock Spike, Rock Barrage, Sandstorm |
| Wind | Wind Slash, Tornado, Air Burst |
| Arcane | Arcane Blast, Magic Missile, Mana Explosion, Arcane Circle |
| Shadow | Shadow Portal, Dark Slash, Void Explosion |
| Holy | Divine Beam, Holy Explosion |
| Explosions | Explosion, Ground Explosion |

Een effect kan via tags in meerdere filters verschijnen. De Wind-filter toont bijvoorbeeld ook Fire Tornado. De galerij groepeert de 40 unieke effecten op hun hoofdcategorie. Gebruik `Ctrl+K` of `⌘K` om te zoeken. Op smalle schermen schuift de categorieënrij horizontaal binnen de navigatie.

## Inspector

Open een effect om het te bekijken met afspeelbediening, snelheid, zoom, achtergrond en optionele gloed. De inspector toont de native resolutie, animatieduur, het aantal frames en de afspeelfrequentie op basis van 30 bronframes per seconde. Het transparante schaakbord is een weergaveachtergrond. Volledig scherm gebruikt de Fullscreen API waar beschikbaar en vult anders het browservenster. Met Escape sluit je de vergrote weergave.

## Architectuur

| Locatie | Verantwoordelijkheid |
| --- | --- |
| `src/effects/catalog.ts` | Stabiele effect-ID’s, hoofdcategorieën, tags, native afmetingen, duur, palet, representatieve frames en kaartbreedtes |
| `src/effects/` | Deterministische renderers per effectfamilie voor vuur, energie, ijs, water, aarde, wind en magie |
| `src/engine/pixels.ts` | Gehele pixelcoördinaten, seeded variatie, eenvoudige rasterprimitieven en het renderen van precies één frame |
| `src/engine/shapes.ts` | Gedeelde vormen voor facetten, bogen, rook, vonken, brokstukken en runen |
| `src/engine/playback.ts` | Een gedeelde animatieklok met IntersectionObserver en pauzeren in verborgen tabbladen |
| `src/components/` | Galerij, canvasadapter, inspector en pictogrammen |
| `src/App.tsx` en `src/state.ts` | Navigatie, filters, selectie, opslag en voorkeur voor minder beweging |

Effectrenderers krijgen een pixelcontext, een genormaliseerde fase, een palet en een canvasresolutie. De beschikbare resoluties zijn 64 × 64, 96 × 96, 128 × 128, 192 × 192 en 256 × 128. Voor enkele oorspronkelijke composities plaatst `fitArt` de artboard-coördinaten op hele pixels van het nieuwe canvas. CSS schaalt de resultaten met nearest-neighbor. De galerij toont elk tweede animatieframe (15 updates per seconde bij ononderbroken afspelen), terwijl de inspector bij normale snelheid de volledige bronreeks gebruikt. Zodra een preview buiten beeld raakt, stopt het tekenen en blijft zijn afspeelpositie behouden. Achter een geopende inspector staat de galerij stil. De systeemvoorkeur voor minder beweging zet automatisch afspelen standaard uit.

De frame-renderfunctie is ook bruikbaar voor latere paletbewerking, tijdlijn en spritesheetexport. Frameduur en afmetingen zijn beschikbaar voor JSON-metadata. Achtergrond, zoom en gloed zijn aparte weergave-instellingen. Sprite Export staat als geplande functie in de navigatie.

## Ontwikkelen en controleren

| Commando | Controle |
| --- | --- |
| `npm run typecheck` | TypeScript in strict mode |
| `npm run lint` | ESLint en React Hooks-regels |
| `npm test` | Catalogus, determinisme, rastercoördinaten voor elk frame, filters en afspeeltiming |
| `npm run build` | Typecontrole en productiebundel in `dist/` |
| `npm run preview` | Productiebundel lokaal openen na de build |

Controleer wijzigingen aan de galerij en inspector in de browser op 1920 × 1080, 1440 × 1000, 1280 × 800, 768 × 1024, 390 × 844 en 320 × 720. Bekijk naast representatieve frames ook opbouw, piekmoment en uitdoving. Controleer bij afspeelwijzigingen of een canvas buiten beeld stopt, na terugscrollen verdergaat en of de voorkeur voor minder beweging werkt.
