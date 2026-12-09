import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'heal-aoe', name: "Healing ring", category: 'Holy',
  description: "Plus marks rise from a broad restoring circle after it opens.",
  seconds: 2.9, loop: false, palette: 'holy', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["heal-aoe"],
})
