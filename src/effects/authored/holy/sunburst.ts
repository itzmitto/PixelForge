import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'sunburst', name: "Sunburst", category: 'Holy',
  description: "Thin radial rays turn around a dense gold core.",
  seconds: 4, loop: true, palette: 'holy', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["sunburst"],
})
