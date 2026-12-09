import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'jetpack', name: "Jetpack", category: 'Sci-fi',
  description: "Two small mechanical jets emit exhaust and pale shock diamonds.",
  seconds: 2, loop: true, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: false, draw: technology["jetpack"],
})
