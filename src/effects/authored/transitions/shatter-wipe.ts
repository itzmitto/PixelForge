import { referenceEffect } from '../../reference/art.ts'
import { transitions } from '../../reference/transitions.ts'

export default referenceEffect({
  id: 'shatter-wipe', name: "Shatter wipe", category: 'Transitions',
  description: "Polygon fragments separate from the panel, tumble and fall.",
  seconds: 2.8, loop: false, palette: 'ice', size: [144, 96],
  poster: 0.49, actor: false, draw: transitions["shatter-wipe"],
})
