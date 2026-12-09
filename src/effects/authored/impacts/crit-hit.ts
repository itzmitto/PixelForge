import { referenceEffect } from '../../reference/art.ts'
import { impacts } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'crit-hit', name: "Critical hit", category: 'Impacts',
  description: "A sharp star surrounds an expanding ring and scattered chips.",
  seconds: 0.9, loop: false, palette: 'sun', size: [144, 112],
  poster: 0.49, actor: false, draw: impacts["crit-hit"],
})
