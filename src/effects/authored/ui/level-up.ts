import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'level-up', name: "Level up", category: 'UI',
  description: "A rising label crosses a floor glyph and rays of light.",
  seconds: 3.2, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: true, draw: ui["level-up"],
})
