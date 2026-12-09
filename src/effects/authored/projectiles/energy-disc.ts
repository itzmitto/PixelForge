import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'energy-disc', name: "Energy disc", category: 'Projectiles',
  description: "A hollow bladed disk rotates around a pale hub.",
  seconds: 0.5, loop: true, palette: 'neon', size: [144, 96],
  poster: 0.49, actor: false, draw: projectiles["energy-disc"],
})
