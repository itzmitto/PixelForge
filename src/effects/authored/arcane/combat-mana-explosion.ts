import { spellEffect } from '../../repertoire/effect.ts'
import { sphere } from '../../repertoire/projectiles.ts'
import { corona, shockwave, sigil } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'combat-mana-explosion', name: 'Mana Explosion (Combat)', category: 'Arcane', status: 'arcane',
  description: "A raw mana prism fractures into a high angular star over a runic shock ring.",
  duration: 2.37, release: .41, hits: [.59], power: 1.28,
  weapon: 'wand', particle: 'rune', style: 'staff',
  cues: [
    [sphere, .40, .59, 'path', 13, 9],
    [corona, .55, .83, 'target', 36, 12],
    [sigil, .55, .92, 'ground', 32, 9],
    [shockwave, .61, .95, 'ground', 37, 3],
  ],
})
