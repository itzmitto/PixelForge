import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'bleeding', name: "Bleeding", category: 'Status',
  description: "Red droplets burst away from the torso and settle in a low stain.",
  seconds: 2.4, loop: true, palette: 'red', size: [128, 112],
  poster: 0.49, actor: true, draw: condition["bleeding"],
})
