import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'heart-lost', name: "Heart lost", category: 'UI',
  description: "Three hearts briefly line up as the last breaks away.",
  seconds: 1.5, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: ui["heart-lost"],
})
