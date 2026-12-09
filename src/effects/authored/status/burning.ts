import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'burning', name: "Burning", category: 'Status',
  description: "Hot tongues climb over scorched armor and shed embers.",
  seconds: 1.2, loop: true, palette: 'fire', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["burning"],
})
