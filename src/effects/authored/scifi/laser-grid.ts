import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'laser-grid', name: "Laser grid", category: 'Sci-fi',
  description: "Beams scissor between two powered posts.",
  seconds: 3, loop: true, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: false, draw: technology["laser-grid"],
})
