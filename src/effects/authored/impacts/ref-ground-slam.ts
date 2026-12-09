import { referenceEffect } from '../../reference/art.ts'
import { impacts } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'ref-ground-slam', name: "Ground slam Impact", category: 'Impacts',
  description: "A floor fault opens into traveling waves and rising grit.",
  seconds: 3.2, loop: false, palette: 'sun', size: [144, 112],
  poster: 0.49, actor: false, draw: impacts["ground-slam"],
})
