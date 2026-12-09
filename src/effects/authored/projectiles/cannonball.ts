import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'cannonball', name: "Cannon shot", category: 'Projectiles',
  description: "A heavy shot rises away from a low cannon through a cloud of muzzle smoke.",
  seconds: 3.8, loop: false, palette: 'earth', size: [144, 96],
  poster: 0.49, actor: false, draw: projectiles["cannonball"],
})
