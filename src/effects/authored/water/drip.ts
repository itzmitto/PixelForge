import { referenceEffect } from '../../reference/art.ts'
import { waterEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'drip', name: "Drip", category: 'Water',
  description: "A bead grows beneath stone, drops, and leaves a low ring.",
  seconds: 1.6, loop: true, palette: 'water', size: [144, 112],
  poster: 0.49, actor: false, draw: waterEnvironment["drip"],
})
