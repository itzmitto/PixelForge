import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'confetti', name: "Confetti", category: 'UI',
  description: "Tiny ribbons arc up, turn and drift out.",
  seconds: 3.4, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: ui["confetti"],
})
