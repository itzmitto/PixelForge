import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'vine-whip', name: "Vine whip", category: 'Nature',
  description: "A thorny curve lashes sideways and breaks into a spray.",
  seconds: 1.4, loop: false, palette: 'nature', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["vine-whip"],
})
