import { referenceEffect } from '../../reference/art.ts'
import { iceArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'ice-shatter', name: "Ice shatter", category: 'Ice',
  description: "A suspended block breaks into distinct sharp crystal chips.",
  seconds: 2.8, loop: false, palette: 'ice', size: [144, 112],
  poster: 0.49, actor: false, draw: iceArt["ice-shatter"],
})
