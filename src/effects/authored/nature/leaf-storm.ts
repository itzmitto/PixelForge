import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'leaf-storm', name: "Leaf storm", category: 'Nature',
  description: "Flipped leaves travel through a tilted funnel of pale wind.",
  seconds: 2.4, loop: true, palette: 'nature', size: [128, 112],
  poster: 0.49, actor: true, draw: magicArt["leaf-storm"],
})
