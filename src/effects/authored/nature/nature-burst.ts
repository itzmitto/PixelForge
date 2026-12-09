import { spellEffect } from '../../repertoire/effect.ts'
import { corona, sigil } from '../../repertoire/fields.ts'
import { blooms } from '../../repertoire/terrain.ts'
import { wings } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'nature-burst', name: 'Nature Burst', category: 'Nature', status: 'nature',
  description: "A circle of shoots opens small blooms and a rising fan of bright leaves.",
  duration: 2.32, release: .38, hits: [.60], power: 1.09,
  weapon: 'wand', particle: 'leaf', style: 'staff',
  cues: [
    [sigil, .19, .68, 'ground', 35, 11],
    [blooms, .38, .9, 'ground', 33, 7],
    [wings, .55, .88, 'target', 35, 11],
    [corona, .59, .86, 'target', 24, 10],
  ],
})
