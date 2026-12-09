import { referenceEffect } from '../../reference/art.ts'
import { iceArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'blizzard-vortex', name: "Blizzard vortex", category: 'Ice',
  description: "Crystalline snow crosses three twisting ribbons above a cold funnel.",
  seconds: 2, loop: true, palette: 'ice', size: [144, 112],
  poster: 0.49, actor: false, draw: iceArt["blizzard-vortex"],
})
