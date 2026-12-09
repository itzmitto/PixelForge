import { referenceEffect } from '../../reference/art.ts'
import { impacts } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'parry', name: "Parry", category: 'Impacts',
  description: "Two crossing edges flare around one bright impact.",
  seconds: 1, loop: false, palette: 'sun', size: [144, 112],
  poster: 0.49, actor: false, draw: impacts["parry"],
})
