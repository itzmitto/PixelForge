import { referenceEffect } from '../../reference/art.ts'
import { impacts } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'heavy-landing', name: "Heavy landing", category: 'Impacts',
  description: "Two delayed rings of dust mark a heavy landing.",
  seconds: 1.6, loop: false, palette: 'sun', size: [144, 112],
  poster: 0.49, actor: true, draw: impacts["heavy-landing"],
})
