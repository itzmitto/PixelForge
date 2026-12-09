import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'cursed', name: "Cursed", category: 'Status',
  description: "A runic pool and a jagged split darken the armor.",
  seconds: 2.4, loop: true, palette: 'shadow', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["cursed"],
})
