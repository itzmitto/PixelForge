import { referenceEffect } from '../../reference/art.ts'
import { transitions } from '../../reference/transitions.ts'

export default referenceEffect({
  id: 'crt-off', name: "CRT off", category: 'Transitions',
  description: "Scanlines compress into one bright horizontal line and shut down.",
  seconds: 2, loop: false, palette: 'neon', size: [144, 96],
  poster: 0.49, actor: false, draw: transitions["crt-off"],
})
