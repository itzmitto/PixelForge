import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'energy-core', name: "Energy core", category: 'Sci-fi',
  description: "An electric core hangs inside a rotating mechanical cage.",
  seconds: 2.4, loop: true, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: false, draw: technology["energy-core"],
})
