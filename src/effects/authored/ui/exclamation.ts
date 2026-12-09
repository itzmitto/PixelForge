import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'exclamation', name: "Exclamation", category: 'UI',
  description: "A triangular alert springs up over a glint.",
  seconds: 1.4, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: true, draw: ui["exclamation"],
})
