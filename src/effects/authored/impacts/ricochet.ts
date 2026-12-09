import { referenceEffect } from '../../reference/art.ts'
import { impacts } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'ricochet', name: "Ricochet", category: 'Impacts',
  description: "A descending tracer deflects from a glowing mark on the floor.",
  seconds: 1.1, loop: false, palette: 'sun', size: [144, 112],
  poster: 0.43, actor: false, draw: impacts["ricochet"],
})
