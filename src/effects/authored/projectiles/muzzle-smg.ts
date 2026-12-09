import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'muzzle-smg', name: "SMG burst", category: 'Projectiles',
  description: "Repeated miniature flashes leave a rolling stack of smoke wisps.",
  seconds: 1, loop: true, palette: 'sun', size: [144, 96],
  poster: 0.28, actor: false, draw: projectiles["muzzle-smg"],
})
