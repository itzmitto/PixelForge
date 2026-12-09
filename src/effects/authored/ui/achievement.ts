import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'achievement', name: "Achievement", category: 'UI',
  description: "A reward banner lands with a gold badge and falling confetti.",
  seconds: 2.4, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: ui["achievement"],
})
