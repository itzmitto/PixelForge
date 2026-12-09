import { referenceEffect } from '../../reference/art.ts'
import { closeCombat } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'claw-swipe', name: "Claw swipe", category: 'Melee',
  description: "Three staggered claw arcs rake down and throw hot scraps.",
  seconds: 0.9, loop: false, palette: 'physical', size: [128, 112],
  poster: 0.49, actor: true, draw: closeCombat["claw-swipe"],
})
