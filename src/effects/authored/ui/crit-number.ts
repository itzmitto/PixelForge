import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'crit-number', name: "Crit number", category: 'UI',
  description: "A high damage number kicks upward through a bright starburst.",
  seconds: 1.5, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: ui["crit-number"],
})
