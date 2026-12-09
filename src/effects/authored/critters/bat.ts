import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'bat', name: "Bat", category: 'Critters',
  description: "A scalloped pair of wings folds, dips and opens in a looping flight.",
  seconds: 2.4, loop: true, palette: 'shadow', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["bat"],
})
