import { referenceEffect } from '../../reference/art.ts'
import { projectiles } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'bullet-tracer', name: "Bullet tracer", category: 'Projectiles',
  description: "A long bright slug leads a narrow collapsing tail.",
  seconds: 0.6, loop: true, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: projectiles["bullet-tracer"],
})
