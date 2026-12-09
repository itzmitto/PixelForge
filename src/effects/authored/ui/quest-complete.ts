import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'quest-complete', name: "Quest complete", category: 'UI',
  description: "A short quest badge slides in and lights its check mark.",
  seconds: 2.6, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: ui["quest-complete"],
})
