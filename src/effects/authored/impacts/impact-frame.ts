import { referenceEffect } from '../../reference/art.ts'
import { impacts } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'impact-frame', name: "Impact frame", category: 'Impacts',
  description: "High-contrast rays reverse for two beats and pull away.",
  seconds: 0.3, loop: false, palette: 'sun', size: [144, 112],
  poster: 0.49, actor: false, draw: impacts["impact-frame"],
})
