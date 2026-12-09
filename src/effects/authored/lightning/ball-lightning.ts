import { referenceEffect } from '../../reference/art.ts'
import { stormArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'ball-lightning', name: "Ball lightning", category: 'Lightning',
  description: "A wandering electric globe sheds short arcs around its edges.",
  seconds: 4, loop: true, palette: 'lightning', size: [144, 112],
  poster: 0.49, actor: false, draw: stormArt["ball-lightning"],
})
