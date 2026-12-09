import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'spore-burst', name: "Spore burst", category: 'Nature',
  description: "Glowing caps press out glowing grains into rising vapor.",
  seconds: 3.2, loop: false, palette: 'nature', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["spore-burst"],
})
