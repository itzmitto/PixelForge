import { spellEffect } from '../../repertoire/effect.ts'
import { fault, ridgeline, vines } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'combat-thorn-eruption', name: 'Thorn Eruption (Combat)', category: 'Nature', status: 'nature',
  description: "Staggered crooked shoots pierce the ground and trail needles beneath bright leaves.",
  duration: 2.25, release: .41, hits: [.61], power: 1.18,
  weapon: 'wand', particle: 'leaf', style: 'staff',
  cues: [
    [fault, .32, .71, 'ground', 34, 7],
    [vines, .39, .85, 'ground', 39, 7],
    [ridgeline, .56, .89, 'ground', 26, 6],
  ],
})
