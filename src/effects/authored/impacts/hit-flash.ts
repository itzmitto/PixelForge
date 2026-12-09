import { referenceEffect } from '../../reference/art.ts'
import { impacts } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'hit-flash', name: "Hit flash", category: 'Impacts',
  description: "A bright broken frame and several diagonal lines mark a fast hit.",
  seconds: 0.5, loop: false, palette: 'sun', size: [144, 112],
  poster: 0.42, actor: true, draw: impacts["hit-flash"],
})
