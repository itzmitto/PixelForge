import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'warp-out', name: "Warp out", category: 'Sci-fi',
  description: "A turning projection thins into a seam before it disappears.",
  seconds: 2.6, loop: false, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: true, draw: technology["warp-out"],
})
