import { referenceEffect } from '../../reference/art.ts'
import { stormArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'tesla-coil', name: "Tesla coil", category: 'Lightning',
  description: "A steel torus sparks above the turns of a coiled stand.",
  seconds: 2.4, loop: true, palette: 'lightning', size: [144, 112],
  poster: 0.49, actor: false, draw: stormArt["tesla-coil"],
})
