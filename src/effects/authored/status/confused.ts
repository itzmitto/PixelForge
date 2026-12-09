import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'confused', name: "Confused", category: 'Status',
  description: "Punctuation circles a wavering knight.",
  seconds: 2.4, loop: true, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["confused"],
})
