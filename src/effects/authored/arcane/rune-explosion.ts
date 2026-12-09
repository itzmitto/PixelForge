import { spellEffect } from '../../repertoire/effect.ts'
import { corona, sigil, ward } from '../../repertoire/fields.ts'
import { fault } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'rune-explosion', name: 'Rune Explosion', category: 'Arcane', status: 'arcane',
  description: "Floor runes flip outward as a hex frame breaks into luminous shards.",
  duration: 2.43, release: .41, hits: [.62], power: 1.28,
  weapon: 'orb', particle: 'rune', style: 'twohand',
  cues: [
    [sigil, .18, .69, 'ground', 37, 12],
    [ward, .39, .66, 'target', 24, 6],
    [corona, .61, .91, 'target', 38, 14],
    [fault, .63, .93, 'ground', 39, 8],
  ],
})
