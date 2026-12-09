import { referenceEffect } from '../../reference/art.ts'
import { iceArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'ref-ice-lance', name: "Ice lance in Flight", category: 'Ice',
  description: "A faceted spear travels through a narrow belt of crystalline frost.",
  seconds: 0.8, loop: true, palette: 'ice', size: [144, 112],
  poster: 0.49, actor: false, draw: iceArt["ice-lance-flight"],
})
