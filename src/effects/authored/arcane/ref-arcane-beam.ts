import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'ref-arcane-beam', name: "Arcane beam Loop", category: 'Arcane',
  description: "A continuous runic beam sends moving ripples between its two bright anchors.",
  seconds: 1.2, loop: true, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: true, draw: magicArt["arcane-beam-loop"],
})
