import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'force-field', name: "Force field", category: 'Sci-fi',
  description: "A translucent dome catches short incoming tracer streaks.",
  seconds: 2.4, loop: true, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: true, draw: technology["force-field"],
})
