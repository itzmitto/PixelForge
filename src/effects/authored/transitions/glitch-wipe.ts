import { referenceEffect } from '../../reference/art.ts'
import { transitions } from '../../reference/transitions.ts'

export default referenceEffect({
  id: 'glitch-wipe', name: "Glitch wipe", category: 'Transitions',
  description: "Horizontal blocks break at different rates as a sharp edge advances.",
  seconds: 1.8, loop: false, palette: 'neon', size: [144, 96],
  poster: 0.49, actor: false, draw: transitions["glitch-wipe"],
})
