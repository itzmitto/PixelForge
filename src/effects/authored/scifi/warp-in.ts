import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'warp-in', name: "Warp in", category: 'Sci-fi',
  description: "A bright column assembles a small rotating wire form.",
  seconds: 3, loop: false, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: true, draw: technology["warp-in"],
})
