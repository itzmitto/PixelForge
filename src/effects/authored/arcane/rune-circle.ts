import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'rune-circle', name: "Rune circle", category: 'Arcane',
  description: "Chasing points travel across a perspective runic seal.",
  seconds: 4, loop: true, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["rune-circle"],
})
