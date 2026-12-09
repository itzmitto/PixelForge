import { spellEffect } from '../../repertoire/effect.ts'
import { corona, sigil, ward } from '../../repertoire/fields.ts'
import { crescent } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'sacred-sword', name: 'Sacred Sword', category: 'Holy', status: 'holy',
  description: "A white-gold blade traces a sharp edge through three interlocking marks.",
  duration: 1.99, release: .42, hits: [.57], power: 1.13,
  weapon: 'longsword', particle: 'magic', style: 'sweep',
  cues: [
    [ward, .24, .46, 'source', 17, 6],
    [crescent, .40, .69, 'path', 37, 2],
    [corona, .56, .83, 'target', 29, 9],
    [sigil, .58, .9, 'ground', 29, 7],
  ],
})
