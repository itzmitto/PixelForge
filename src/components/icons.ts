import { Leaf, FlaskConical, CircleDot, Crosshair, Droplet, Flame, Grid2X2, Moon, Mountain, Orbit, Sparkles, Snowflake, Sun, Swords, UserRound, Wind, Zap, Bomb } from 'lucide-react'
import type { Filter } from '../effects/catalog.ts'

export const categoryIcons = {
  'All Effects': Grid2X2,
  Fire: Flame,
  Lightning: Zap,
  Ice: Snowflake,
  Water: Droplet,
  Earth: Mountain,
  Wind,
  Arcane: Sparkles,
  Holy: Sun,
  Shadow: Moon,
  Explosions: Bomb,
  Poison: FlaskConical,
  Blood: Droplet,
  Cosmic: Orbit,
  Nature: Leaf,
  Projectiles: Crosshair,
  Melee: Swords,
  Moves: Swords,
  Impacts: CircleDot,
  Portals: Orbit,
  'Character Effects': UserRound,
} satisfies Record<Filter, typeof Flame>
