import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'ref-poison-cloud', name: "Poison cloud Loop", category: 'Nature',
  description: "Green gas travels in two low, overlapping layers of bubbling vapor.",
  seconds: 4, loop: true, palette: 'poison', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["poison-cloud-loop"],
})
