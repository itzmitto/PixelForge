import { referenceEffect } from '../../reference/art.ts'
import { pickups } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'xp-orb', name: "XP orb", category: 'Pickups',
  description: "An experience mote hangs inside a ring of small orbiting stars.",
  seconds: 1.8, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: pickups["xp-orb"],
})
