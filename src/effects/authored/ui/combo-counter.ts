import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'combo-counter', name: "Combo counter", category: 'UI',
  description: "A stacked strike count changes and briefly flares on each increase.",
  seconds: 1.45, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: ui["combo-counter"],
})
