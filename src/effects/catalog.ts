import { aegisRipostePreview } from './authored/holy/aegis-riposte.ts'
import { cinderGreatbladePreview } from './authored/fire/cinder-greatblade.ts'
import { tempestCrosscutPreview } from './authored/wind/tempest-crosscut.ts'
import { cryostasisLockPreview } from './authored/ice/cryostasis-lock.ts'
import { soulTetherPreview } from './authored/shadow/soul-tether.ts'
import { sunsteelComboPreview } from './authored/holy/sunsteel-combo.ts'
import { authored } from './authored.generated.ts'
import { aureateAegisPreview } from './authored/holy/aureate-aegis.ts'
import type { RasterEffect } from '../engine/program.ts'
import { fitArt, FPS } from '../engine/pixels.ts'
import type { DrawEffect, Palette, Resolution } from '../engine/pixels.ts'
import { explosion, fireball, firestorm, pillar, tornado } from './fire.ts'
import { arcane, chain, lightningBeam, orb, portal, strike, thunderstorm } from './energy.ts'
import { blizzard, frozenOrb, iceSpike, nova, shards } from './ice.ts'
import { breath, flameWave, groundExplosion, inferno, meteor } from './pyro.ts'
import { earthquake, rockBarrage, rockSpike, sandstorm } from './terrain.ts'
import { aquaBeam, tidalWave, waterBlast, waterVortex } from './water.ts'
import { airBurst, airTornado, windSlash } from './wind.ts'
import { arcaneCircle, darkSlash, divineBeam, holyExplosion, magicMissile, manaExplosion, voidExplosion } from './magic.ts'

export const elements = ['Fire', 'Lightning', 'Ice', 'Water', 'Earth', 'Wind', 'Arcane', 'Shadow', 'Holy', 'Explosions', 'Poison', 'Blood', 'Cosmic', 'Nature'] as const
export const tags = ['Projectiles', 'Melee', 'Impacts', 'Portals', 'Character Effects'] as const
export const categories = [...elements, ...tags] as const
export type Element = typeof elements[number]
export type Category = typeof categories[number]
export type Filter = 'All Effects' | Category

export const descriptions: Record<Filter, string> = {
  'All Effects': 'Elemental spells, impacts and projectiles for 2D games.',
  Fire: 'Ember trails, flame columns and rolling waves of heat.',
  Lightning: 'Forked strikes, unstable charges and sustained arcs.',
  Ice: 'Crystalline bursts, drifting flurries and frozen projectiles.',
  Water: 'Foam, currents and fast-moving sheets of water.',
  Earth: 'Splintering stone, ground ruptures and drifting dust.',
  Wind: 'Gusts, cutting crescents and spirals of moving air.',
  Arcane: 'Runic circles, seeking bolts and bursts of raw mana.',
  Shadow: 'Dark rifts, sweeping cuts and collapsing singularities.',
  Holy: 'Radiant columns and golden bursts.',
  Explosions: 'Hot blasts, ground shockwaves and tumbling debris.',
  Poison: 'Toxic vapors, corrosive droplets and venomous magic.',
  Blood: 'Crimson vortices and pulsing blood magic.',
  Cosmic: 'Gravitational anomalies and celestial phenomena.',
  Nature: 'Rapid growth, thorny vines and wild flora.',
  Projectiles: 'Effects that travel from launch to contact.',
  Melee: 'Directional cuts and close-range attack effects.',
  Impacts: 'Bursts and debris for the moment of contact.',
  Portals: 'Animated rifts and gateways.',
  'Character Effects': 'Persistent fields and charges that can follow a sprite.',
}

const palettes = {
  fire: ['#30202d', '#793128', '#d44826', '#ff8736', '#ffd26a', '#fff6cc'],
  electric: ['#222342', '#3755a0', '#567df7', '#82bfff', '#bbecff', '#f8fdff'],
  ice: ['#15313f', '#23577c', '#359cc9', '#77dcf2', '#b8f5fb', '#f4ffff'],
  water: ['#122742', '#174678', '#216cb5', '#30abe8', '#79e5f5', '#e4feff'],
  earth: ['#282035', '#614538', '#986849', '#c79760', '#e9c48b', '#fff2c6'],
  wind: ['#203439', '#31595c', '#55918c', '#88bdab', '#c3e6cf', '#f3fff0'],
  arcane: ['#28204b', '#523690', '#8a53d9', '#bd86ff', '#e1bbff', '#fcf2ff'],
  shadow: ['#21112f', '#4b245e', '#823c9f', '#ba5ad5', '#eea6fe', '#ffe1ff'],
  holy: ['#3b2b35', '#775032', '#b8803d', '#efb958', '#ffde8a', '#fff9db'],
} as const satisfies Record<string, Palette>

const compact = [64, 64] as const
const small = [96, 96] as const
const standard = [128, 128] as const
const large = [192, 192] as const
const panorama = [256, 128] as const
const legacy: Resolution = [112, 82]

interface EffectMetadata {
  id: string
  name: string
  category: Element
  tags: readonly Category[]
  description: string
  size: Resolution
  span: 1 | 2 | 3
  frames: number
  poster: number
  loop: boolean
  palette: Palette
}

export type AuthoredEffect = EffectMetadata & RasterEffect
export type Effect = (EffectMetadata & { draw: DrawEffect }) | AuthoredEffect

function define(
  id: string, name: string, category: Element, tags: Category[], description: string,
  duration: number, pose: number, size: Resolution, span: Effect['span'],
  palette: Palette, draw: DrawEffect, loop = false,
): Effect {
  const frames = Math.round(duration * FPS)
  return { id, name, category, tags, description, size, span, frames, poster: Math.floor(frames * pose), loop, palette, draw }
}

const catalogEntries: readonly Effect[] = [
  define('fireball', 'Fireball', 'Fire', ['Projectiles'], 'A molten projectile with a white-hot core, a ragged flame trail, and drifting embers.', 1.2, 0.53, small, 1, palettes.fire, fitArt(fireball, legacy)),
  define('fire-tornado', 'Fire Tornado', 'Fire', ['Wind'], 'A twisting column of flame that lifts sparks and smoke from a scorched ground ring.', 2.4, 0.25, standard, 1, palettes.fire, fitArt(tornado, legacy), true),
  define('firestorm', 'Firestorm', 'Fire', ['Projectiles', 'Impacts'], 'A staggered volley of meteors that break into sparks and smoke on impact.', 2.6, 0.32, panorama, 2, palettes.fire, firestorm, true),
  define('flame-pillar', 'Flame Pillar', 'Fire', ['Impacts'], 'A ground flash erupts into a narrow column of layered flame before cooling to embers.', 1.8, 0.37, standard, 1, palettes.fire, fitArt(pillar, legacy)),
  define('fire-breath', 'Fire Breath', 'Fire', [], 'A narrow jet fans into a turbulent cone of hot vapor and embers.', 1.9, 0.43, standard, 1, palettes.fire, breath),
  define('meteor', 'Meteor', 'Fire', ['Projectiles', 'Impacts'], 'A cracked molten stone falls on a marked point and sends a mushroom of smoke and sparks skyward.', 2.2, 0.55, panorama, 2, palettes.fire, meteor),
  define('flame-wave', 'Flame Wave', 'Fire', ['Melee'], 'A curling crest of flame races low across the ground, leaving a short chain of embers.', 1.5, 0.46, standard, 1, palettes.fire, flameWave),
  define('inferno', 'Inferno', 'Fire', ['Impacts'], 'A bed of coals ignites into overlapping curtains of fire and rising smoke.', 2.8, 0.38, panorama, 3, palettes.fire, inferno),
  define('lightning-strike', 'Lightning Strike', 'Lightning', ['Impacts'], 'A branching bolt strikes the ground, leaving a widening ring and scattered blue sparks.', 1.2, 0.16, standard, 1, palettes.electric, fitArt(strike, legacy)),
  define('chain-lightning', 'Chain Lightning', 'Lightning', [], 'A staggered electrical arc jumps across five targets, leaving a charge at each contact.', 1.6, 0.49, standard, 1, palettes.electric, fitArt(chain, legacy)),
  define('electric-orb', 'Electric Orb', 'Lightning', ['Character Effects'], 'A hovering sphere of charge with orbiting traces and unstable electrical filaments.', 2, 0.34, small, 1, palettes.electric, fitArt(orb, legacy), true),
  define('thunderstorm', 'Thunderstorm', 'Lightning', ['Impacts'], 'An illuminated storm cloud drops rain and a staggered sequence of branching bolts.', 3, 0.42, large, 2, palettes.electric, thunderstorm),
  define('lightning-beam', 'Lightning Beam', 'Lightning', ['Impacts'], 'A charged muzzle fires a long, unstable arc that branches along its path.', 1.8, 0.46, panorama, 2, palettes.electric, lightningBeam),
  define('frost-nova', 'Frost Nova', 'Ice', ['Impacts'], 'A low ring of frost expands outward and raises a crown of cold crystals.', 1.5, 0.35, standard, 1, palettes.ice, fitArt(nova, legacy)),
  define('ice-shards', 'Ice Shards', 'Ice', [], 'A line of faceted ice spikes breaks through the ground and scatters frozen splinters.', 1.8, 0.42, standard, 1, palettes.ice, fitArt(shards, legacy)),
  define('blizzard', 'Blizzard', 'Ice', [], 'Two layers of snow and long wind-driven streaks cross a drifting cloud bank.', 2.6, 0.29, panorama, 2, palettes.ice, blizzard, true),
  define('ice-spike', 'Ice Spike', 'Ice', ['Impacts'], 'A central frozen spear punches upward, flanked by smaller breaking shards.', 1.5, 0.41, small, 1, palettes.ice, iceSpike),
  define('frozen-orb', 'Frozen Orb', 'Ice', ['Character Effects'], 'A slowly turning snow crystal sheds frost while hovering inside a halo.', 2.2, 0.33, compact, 1, palettes.ice, frozenOrb, true),
  define('water-blast', 'Water Blast', 'Water', ['Impacts'], 'A fan of water shoots upward, breaks into droplets and spreads into ripples.', 1.4, 0.31, standard, 1, palettes.water, waterBlast),
  define('water-vortex', 'Water Vortex', 'Water', ['Character Effects'], 'Foam ribbons spiral into a dark, shallow whirlpool.', 2.5, 0.37, standard, 1, palettes.water, waterVortex, true),
  define('tidal-wave', 'Tidal Wave', 'Water', [], 'A breaking wall of water travels sideways with a bright curled lip and falling spray.', 1.9, 0.43, panorama, 2, palettes.water, tidalWave),
  define('aqua-beam', 'Aqua Beam', 'Water', ['Projectiles'], 'A pressurized stream carries rotating cross-sections toward a bright splash.', 1.7, 0.44, panorama, 2, palettes.water, aquaBeam),
  define('earthquake', 'Earthquake', 'Earth', ['Impacts'], 'A horizontal field splits into shaking rock slabs, dust and spreading seismic rings.', 2.3, 0.47, panorama, 2, palettes.earth, earthquake),
  define('rock-spike', 'Rock Spike', 'Earth', ['Impacts'], 'Jagged slabs force their way out of a spreading fault.', 1.5, 0.41, standard, 1, palettes.earth, rockSpike),
  define('rock-barrage', 'Rock Barrage', 'Earth', ['Projectiles'], 'Six spinning stones cross the stage at different heights, leaving dusty wakes.', 2, 0.37, standard, 1, palettes.earth, rockBarrage),
  define('sandstorm', 'Sandstorm', 'Earth', [], 'Long sand streaks braid through a low, slowly churning dust cloud.', 2.8, 0.42, panorama, 2, palettes.earth, sandstorm, true),
  define('wind-slash', 'Wind Slash', 'Wind', ['Melee'], 'A pale crescent cuts forward and breaks into fast directional trails.', 1.1, 0.31, small, 1, palettes.wind, windSlash),
  define('tornado', 'Tornado', 'Wind', [], 'Stacked wind ribbons and orbiting dust form a gently leaning funnel.', 2.5, 0.38, large, 2, palettes.wind, airTornado, true),
  define('air-burst', 'Air Burst', 'Wind', ['Impacts'], 'Compressed air opens into staggered, flattened shockwaves.', 1.4, 0.32, panorama, 3, palettes.wind, airBurst),
  define('arcane-blast', 'Arcane Blast', 'Arcane', ['Impacts'], 'A rotating sigil charges into a bright cross-flash and releases a ring of magic.', 1.8, 0.48, standard, 1, palettes.arcane, fitArt(arcane, legacy)),
  define('magic-missile', 'Magic Missile', 'Arcane', ['Projectiles'], 'Three bright missiles weave over one another as their trails twist in flight.', 1.5, 0.57, small, 1, palettes.arcane, magicMissile),
  define('mana-explosion', 'Mana Explosion', 'Arcane', ['Impacts'], 'A collapsing charge launches broad angular shards in an expanding violet starburst.', 1.9, 0.54, large, 2, palettes.arcane, manaExplosion),
  define('arcane-circle', 'Arcane Circle', 'Arcane', ['Character Effects'], 'A rotating floor seal lifts glyphs and motes in a column.', 2.8, 0.37, large, 2, palettes.arcane, arcaneCircle, true),
  define('shadow-portal', 'Shadow Portal', 'Shadow', ['Portals'], 'An unstable rift with a dark center, a rolling rim, and escaping violet motes.', 2.8, 0.42, standard, 2, palettes.shadow, fitArt(portal, legacy), true),
  define('dark-slash', 'Dark Slash', 'Shadow', ['Melee'], 'Overlapping purple crescents sweep around a dark center and peel into fragments.', 1.2, 0.41, standard, 2, palettes.shadow, darkSlash),
  define('void-explosion', 'Void Explosion', 'Shadow', ['Impacts'], 'Matter spirals into a singularity before a ragged ring sends it back outward.', 2.1, 0.63, large, 2, palettes.shadow, voidExplosion),
  define('divine-beam', 'Divine Beam', 'Holy', ['Impacts'], 'A runic seal marks the ground before a tapered column of gold and white descends.', 2, 0.44, large, 3, palettes.holy, divineBeam),
  define('holy-explosion', 'Holy Explosion', 'Holy', ['Impacts'], 'A sunburst of bright wedges opens into golden rings and distant sparks.', 1.7, 0.39, large, 3, palettes.holy, holyExplosion),
  define('explosion', 'Explosion', 'Explosions', ['Impacts'], 'A hot blast separates into tumbling lobes, flying debris, and a rising smoke cloud.', 1.8, 0.29, large, 3, palettes.fire, explosion),
  define('ground-explosion', 'Ground Explosion', 'Explosions', ['Impacts'], 'A fissure flashes, throws a low sheet of flame and sends debris across the ground.', 2.2, 0.29, panorama, 3, palettes.fire, groundExplosion),
  ...authored,
]

// Unified combat previews v1
// Keep the original VFX IDs stable for exports and saved selections.
const previewPairs = [
  ['rune-breaker-volley', 'rune-breaker-combat', 'Rune Breaker'],
  ['shadow-assassination-vfx', 'shadow-assassination-combat', 'Shadow Assassination'],
  ['thunder-execution-vfx', 'thunder-execution-combat', 'Thunder Execution'],
  ['divine-protection-vfx', 'divine-protection-combat', 'Divine Protection'],
] as const
const previewVariants = new Map<string, Effect>()
const canonicalEntries = new Map<string, Effect>()
const hiddenPreviews = new Set<string>()
for (const [id, previewId, name] of previewPairs) {
  const base = catalogEntries.find(item => item.id === id)
  const preview = catalogEntries.find(item => item.id === previewId)
  if (!base || !preview) continue
  // Do not combine incompatible or incomplete local variants.
  if (base.category !== preview.category || base.frames !== preview.frames ||
      base.loop !== preview.loop || base.size.some((v, i) => v !== preview.size[i])) continue
  const tags = [...new Set([...base.tags, ...preview.tags])]
  const description = base.description.replace(/ VFX only, without characters\.$/, '')
  canonicalEntries.set(id, { ...base, name, tags, description })
  previewVariants.set(id, { ...preview, id, name, tags, description })
  hiddenPreviews.add(previewId)
}
previewVariants.set('aureate-aegis', aureateAegisPreview)
// Sword Combat: optional previews
previewVariants.set('aegis-riposte', aegisRipostePreview)
previewVariants.set('cinder-greatblade', cinderGreatbladePreview)
previewVariants.set('tempest-crosscut', tempestCrosscutPreview)
// Character Techniques v1: optional previews
previewVariants.set('cryostasis-lock', cryostasisLockPreview)
previewVariants.set('soul-tether', soulTetherPreview)
previewVariants.set('sunsteel-combo', sunsteelComboPreview)
export const effects: readonly Effect[] = catalogEntries
  .filter(item => !hiddenPreviews.has(item.id))
  .map(item => canonicalEntries.get(item.id) ?? item)

export function combatPreviewFor(effect: Effect): Effect | undefined {
  return previewVariants.get(effect.id)
}

export const featured = effects[1]

export function duration(effect: Effect) {
  return (effect.frames / FPS).toFixed(2) + ' s'
}

export function matchesCategory(effect: Effect, category: Filter) {
  return category === 'All Effects' || effect.category === category || effect.tags.includes(category)
}

export function filterEffects(category: Filter, query = '', favorites?: ReadonlySet<string>) {
  const terms = query.toLowerCase().trim().split(/\s+/)
  return effects.filter(effect => {
    const searchText = [effect.name, effect.category, ...effect.tags, effect.description].join(' ').toLowerCase()
    return matchesCategory(effect, category) && (!favorites || favorites.has(effect.id)) && terms.every(term => searchText.includes(term))
  })
}
