import { spellEffect } from '../../repertoire/effect.ts'
import { sigil, ward } from '../../repertoire/fields.ts'
import { pillar } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'magic-circle', name: 'Magic Circle', category: 'Arcane', status: 'arcane',
  description: "Two angled floor seals interlock before a row of floating runes rises from the center.",
  duration: 2.69, release: .38, hits: [.61], power: .82,
  weapon: 'wand', particle: 'rune', style: 'staff',
  cues: [
    [sigil, .18, .87, 'ground', 37, 13],
    [sigil, .28, .81, 'ground', 23, 7],
    [ward, .42, .78, 'target', 20, 7],
    [pillar, .59, .88, 'ground', 22, 4],
  ],
})
