import { referenceEffect } from '../../reference/art.ts'
import { stormArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'zap-hit', name: "Zap hit", category: 'Lightning',
  description: "A short direct arc ignites a knot of branching filaments.",
  seconds: 0.9, loop: false, palette: 'lightning', size: [144, 112],
  poster: 0.33, actor: false, draw: stormArt["zap-hit"],
})
