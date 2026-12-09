import { referenceEffect } from '../../reference/art.ts'
import { iceArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'ice-crystal', name: "Ice crystal", category: 'Ice',
  description: "Facets turn through three ice tones as highlights orbit the shard.",
  seconds: 3, loop: true, palette: 'ice', size: [144, 112],
  poster: 0.49, actor: false, draw: iceArt["ice-crystal"],
})
