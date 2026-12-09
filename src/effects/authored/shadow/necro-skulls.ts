import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'necro-skulls', name: "Necro skulls", category: 'Shadow',
  description: "Tiny skulls circle an inverted flame in depth.",
  seconds: 3, loop: true, palette: 'shadow', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["necro-skulls"],
})
