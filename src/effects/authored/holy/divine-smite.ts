import { spellEffect } from '../../repertoire/effect.ts'
import { corona, shockwave, sigil } from '../../repertoire/fields.ts'
import { beam } from '../../repertoire/projectiles.ts'

export default spellEffect({
  id: 'divine-smite', name: 'Divine Smite', category: 'Holy', status: 'holy',
  description: "A ground seal draws a gold pillar and an angular impact crown at its base.",
  duration: 2.12, release: .45, hits: [.61], power: 1.29,
  weapon: 'holyhammer', particle: 'magic', style: 'staff',
  cues: [
    [sigil, .20, .59, 'ground', 29, 9],
    [beam, .46, .72, 'sky', 11, 10],
    [corona, .59, .85, 'target', 29, 8],
    [shockwave, .60, .92, 'ground', 37, 2],
  ],
})
