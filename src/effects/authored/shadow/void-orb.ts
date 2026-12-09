import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'void-orb', name: "Void orb", category: 'Shadow',
  description: "A dark orb sits inside spiraling filaments and a pale rim.",
  seconds: 3.2, loop: true, palette: 'shadow', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["void-orb"],
})
