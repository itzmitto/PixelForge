import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'arcane-orb', name: "Arcane orb", category: 'Arcane',
  description: "Two tilted rings turn around a smoky, faceted core.",
  seconds: 2.4, loop: true, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["arcane-orb"],
})
