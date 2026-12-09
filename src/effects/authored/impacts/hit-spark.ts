import { referenceEffect } from '../../reference/art.ts'
import { impacts } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'hit-spark', name: "Hit spark", category: 'Impacts',
  description: "An uneven cross lights a small spray of sparks.",
  seconds: 0.5, loop: false, palette: 'sun', size: [144, 112],
  poster: 0.49, actor: false, draw: impacts["hit-spark"],
})
