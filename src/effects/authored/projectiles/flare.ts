import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'flare', name: "Signal flare", category: 'Projectiles',
  description: "An ascending signal hangs in its own reddish smoke.",
  seconds: 5, loop: false, palette: 'red', size: [144, 96],
  poster: 0.49, actor: false, draw: projectiles["flare"],
})
