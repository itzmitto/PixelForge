import { referenceEffect } from '../../reference/art.ts'
import { fireEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'ref-fireball', name: "Fireball in Flight", category: 'Fire',
  description: "An incandescent head rides a layered trail of torn embers and cooling smoke.",
  seconds: 1.2, loop: true, palette: 'fire', size: [128, 112],
  poster: 0.49, actor: false, draw: fireEnvironment["fireball-flight"],
})
