import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'star-fall', name: "Star fall", category: 'Arcane',
  description: "Staggered violet stars fall along angled paths and flare at the floor.",
  seconds: 2.5, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["star-fall"],
})
