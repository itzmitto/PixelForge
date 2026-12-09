import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'frozen', name: "Frozen", category: 'Status',
  description: "A translucent cage cools the armor and sprouts low crystalline teeth.",
  seconds: 2, loop: true, palette: 'ice', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["frozen"],
})
