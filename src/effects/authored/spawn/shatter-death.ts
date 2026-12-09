import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'shatter-death', name: "Shatter death", category: 'Spawn & Death',
  description: "A frozen silhouette breaks under a radial cloud of fragments.",
  seconds: 3.3, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: true, draw: spawn["shatter-death"],
})
