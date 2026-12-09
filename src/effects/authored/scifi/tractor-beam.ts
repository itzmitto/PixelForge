import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'tractor-beam', name: "Tractor beam", category: 'Sci-fi',
  description: "Floating fragments spiral up toward a hovering mechanical lens.",
  seconds: 3, loop: true, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: false, draw: technology["tractor-beam"],
})
