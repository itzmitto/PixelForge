import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'ref-eclipse', name: "Eclipse Loop", category: 'Shadow',
  description: "An unbroken dark disk turns within a pearly fringe of long, thin rays.",
  seconds: 4, loop: true, palette: 'shadow', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["eclipse-loop"],
})
