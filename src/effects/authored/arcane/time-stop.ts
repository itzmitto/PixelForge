import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'time-stop', name: "Time stop", category: 'Arcane',
  description: "Clock hands slow into a fracture before the dial breaks.",
  seconds: 3.6, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["time-stop"],
})
