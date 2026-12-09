import type { RasterEffect } from '../engine/program.ts'
import { FPS } from '../engine/pixels.ts'
import type { DrawEffect, Palette, Resolution } from '../engine/pixels.ts'

export const elements = ['Moves', 'Fire', 'Lightning', 'Ice', 'Water', 'Earth', 'Wind', 'Arcane', 'Shadow', 'Holy', 'Explosions', 'Poison', 'Blood', 'Cosmic', 'Nature', 'Sci-fi', 'Spawn & Death', 'Status', 'Weather', 'UI', 'Pickups', 'Transitions', 'Critters', 'Melee', 'Projectiles', 'Impacts'] as const
export const tags = ['Portals', 'Character Effects'] as const
export const categories = [...elements, ...tags] as const
export type Element = typeof elements[number]
export type Category = typeof categories[number]
export type Filter = 'All Effects' | Category

export const descriptions: Record<Filter, string> = {
  Moves: 'Complete weapon attacks and character combat animations.',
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
  'Sci-fi': 'Machine light, propulsion, force fields and digital distortion.',
  'Spawn & Death': 'Materialization, removal and transformations.',
  Status: 'Persistent reactions, auras and condition feedback.',
  Weather: 'Atmospheric layers, wind and precipitation.',
  UI: 'Pixel feedback for scores, rewards and notifications.',
  Pickups: 'Looping collectible and treasure sprites.',
  Transitions: 'Pixel masks and animated screen cuts.',
  Critters: 'Small articulated creatures and companions.',
  Projectiles: 'Effects that travel from launch to contact.',
  Melee: 'Directional cuts and close-range attack effects.',
  Impacts: 'Bursts and debris for the moment of contact.',
  Portals: 'Animated rifts and gateways.',
  'Character Effects': 'Persistent fields and charges that can follow a sprite.',
}

export const palettes = {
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

export interface EffectMetadata {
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

const aliases: Readonly<Record<string, string>> = {
  'rune-breaker-combat': 'rune-breaker-volley',
  'shadow-assassination-combat': 'shadow-assassination-vfx',
  'thunder-execution-combat': 'thunder-execution-vfx',
  'divine-protection-combat': 'divine-protection-vfx',
}

export function canonicalEffectId(id: string) {
  return Object.hasOwn(aliases, id) ? aliases[id] : id
}

export function duration(effect: {frames: number; fps?: number}) {
  return (effect.frames / (effect.fps ?? FPS)).toFixed(2) + ' s'
}

export function matchesCategory(effect: Pick<EffectMetadata,'category'|'tags'>, category: Filter) {
  return category === 'All Effects' || effect.category === category || effect.tags.includes(category)
}

