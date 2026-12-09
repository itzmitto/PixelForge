import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'countdown', name: "Countdown", category: 'UI',
  description: "Large numerals tick down while the segments of a ring drain.",
  seconds: 3.1, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.55, actor: false, draw: ui["countdown"],
})
