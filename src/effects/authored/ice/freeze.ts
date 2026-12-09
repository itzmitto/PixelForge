import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'freeze', name: "Freeze", category: 'Ice',
  description: "Frost climbs the armor, seals the figure in a bright cage and shatters off.",
  seconds: 4, loop: false, palette: 'ice', size: [144, 112],
  poster: 0.49, actor: true, draw: condition["freeze"],
})
