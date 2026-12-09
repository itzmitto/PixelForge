import { referenceEffect } from '../../reference/art.ts'
import { impacts } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'bullet-impact', name: "Bullet impact", category: 'Impacts',
  description: "A wall strike sends hot fragments back toward the point of origin.",
  seconds: 1.4, loop: false, palette: 'sun', size: [144, 112],
  poster: 0.49, actor: false, draw: impacts["bullet-impact"],
})
