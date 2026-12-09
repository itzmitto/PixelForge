import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'scanner', name: "Scanner", category: 'Sci-fi',
  description: "A scan bar travels through a rotating wire form and fills a tiny display.",
  seconds: 3.2, loop: true, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: true, draw: technology["scanner"],
})
