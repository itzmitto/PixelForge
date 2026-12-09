import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'glitch', name: "Glitch", category: 'Sci-fi',
  description: "A segmented silhouette briefly tears apart into shifted scan rows.",
  seconds: 2.4, loop: true, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: true, draw: technology["glitch"],
})
