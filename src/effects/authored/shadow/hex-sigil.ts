import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'hex-sigil', name: "Hex sigil", category: 'Shadow',
  description: "A glyph traces itself across a wheel before flaring.",
  seconds: 4.2, loop: false, palette: 'shadow', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["hex-sigil"],
})
