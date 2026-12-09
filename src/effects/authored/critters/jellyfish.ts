import { referenceEffect } from '../../reference/art.ts'
import { critters } from '../../reference/critters.ts'

export default referenceEffect({
  id: 'jellyfish', name: "Jellyfish", category: 'Critters',
  description: "A ribbed bell contracts as its tentacles stream behind it.",
  seconds: 3.2, loop: true, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: false, draw: critters["jellyfish"],
})
