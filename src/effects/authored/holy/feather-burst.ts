import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'feather-burst', name: "Feather burst", category: 'Holy',
  description: "Curled feathers open into a two-wing fan and drift down.",
  seconds: 3, loop: false, palette: 'holy', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["feather-burst"],
})
