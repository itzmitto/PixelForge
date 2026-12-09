import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'spell-charge', name: "Spell charge", category: 'Arcane',
  description: "Spiral sparks fold around a growing hand-sized sphere.",
  seconds: 1.6, loop: true, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: true, draw: magicArt["spell-charge"],
})
