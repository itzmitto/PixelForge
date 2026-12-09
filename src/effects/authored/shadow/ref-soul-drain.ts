import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'ref-soul-drain', name: "Soul drain Loop", category: 'Shadow',
  description: "Wisps curve into a faceted vessel that flashes as the orbit closes.",
  seconds: 3.2, loop: true, palette: 'shadow', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["soul-drain-loop"],
})
