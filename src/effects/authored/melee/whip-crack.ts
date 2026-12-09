import { referenceEffect } from '../../reference/art.ts'
import { closeCombat } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'whip-crack', name: "Whip crack", category: 'Melee',
  description: "A loop travels down a flexible tip and snaps into a small flare.",
  seconds: 0.85, loop: false, palette: 'physical', size: [128, 112],
  poster: 0.49, actor: true, draw: closeCombat["whip-crack"],
})
