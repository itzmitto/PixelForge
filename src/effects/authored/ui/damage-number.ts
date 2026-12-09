import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'damage-number', name: "Damage number", category: 'UI',
  description: "A small damage number rises with directional scratch lines.",
  seconds: 1.05, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: ui["damage-number"],
})
