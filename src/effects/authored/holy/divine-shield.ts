import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'divine-shield', name: "Divine shield", category: 'Holy',
  description: "A gold shell turns around crossing meridians and small glints.",
  seconds: 2.4, loop: true, palette: 'holy', size: [128, 112],
  poster: 0.49, actor: true, draw: magicArt["divine-shield"],
})
