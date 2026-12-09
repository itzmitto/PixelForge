import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'shadow-flames', name: "Shadow flames", category: 'Shadow',
  description: "Three uneven tongues enclose a dark heart.",
  seconds: 2.4, loop: true, palette: 'shadow', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["shadow-flames"],
})
