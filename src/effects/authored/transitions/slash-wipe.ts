import { referenceEffect } from '../../reference/art.ts'
import { transitions } from '../../reference/transitions.ts'

export default referenceEffect({
  id: 'slash-wipe', name: "Slash wipe", category: 'Transitions',
  description: "A thin diagonal cut reveals a solid field behind it.",
  seconds: 1.7, loop: false, palette: 'red', size: [144, 96],
  poster: 0.49, actor: false, draw: transitions["slash-wipe"],
})
