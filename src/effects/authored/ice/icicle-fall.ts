import { referenceEffect } from '../../reference/art.ts'
import { iceArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'icicle-fall', name: "Icicle fall", category: 'Ice',
  description: "A pointed ice shard drops from a thin root and breaks in powder.",
  seconds: 2.6, loop: false, palette: 'ice', size: [144, 112],
  poster: 0.49, actor: false, draw: iceArt["icicle-fall"],
})
