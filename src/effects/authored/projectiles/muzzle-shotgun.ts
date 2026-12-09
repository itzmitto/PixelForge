import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'muzzle-shotgun', name: "Shotgun blast", category: 'Projectiles',
  description: "A short muzzle event fans pellet streaks across a broad region.",
  seconds: 3.2, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.16, actor: false, draw: projectiles["muzzle-shotgun"],
})
