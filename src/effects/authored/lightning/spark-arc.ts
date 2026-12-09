import { referenceEffect } from '../../reference/art.ts'
import { stormArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'spark-arc', name: "Spark arc", category: 'Lightning',
  description: "A rising arc spreads between a pair of tall conducting rods.",
  seconds: 2, loop: true, palette: 'lightning', size: [144, 112],
  poster: 0.49, actor: false, draw: stormArt["spark-arc"],
})
