import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'muzzle-pistol', name: "Pistol shot", category: 'Projectiles',
  description: "A compact point flash throws a few hot streaks and a tumbling brass fleck.",
  seconds: 1.8, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.19, actor: false, draw: projectiles["muzzle-pistol"],
})
