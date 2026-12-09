import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'portal', name: "Portal", category: 'Arcane',
  description: "A thin vertical split bends its rim around a dark center.",
  seconds: 2.4, loop: true, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["portal"],
})
