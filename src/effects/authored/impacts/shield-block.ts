import { referenceEffect } from '../../reference/art.ts'
import { impacts } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'shield-block', name: "Shield block", category: 'Impacts',
  description: "A latticed shield catches a narrow incoming arc and throws sparks back.",
  seconds: 1.1, loop: false, palette: 'sun', size: [144, 112],
  poster: 0.49, actor: true, draw: impacts["shield-block"],
})
