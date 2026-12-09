import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'healing-bloom', name: "Healing bloom", category: 'Nature',
  description: "Branching vines open into bright blooms above a narrow ring.",
  seconds: 3.3, loop: false, palette: 'nature', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["healing-bloom"],
})
