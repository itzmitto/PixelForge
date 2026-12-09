import { referenceEffect } from '../../reference/art.ts'
import { impacts } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'blunt-hit', name: "Blunt hit", category: 'Impacts',
  description: "A soft central flash rolls out across two low rings of dust.",
  seconds: 0.9, loop: false, palette: 'sun', size: [144, 112],
  poster: 0.49, actor: false, draw: impacts["blunt-hit"],
})
