import { referenceEffect } from '../../reference/art.ts'
import { stormArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'charge-up', name: "Charge up", category: 'Lightning',
  description: "Thin arcs race inward toward a pulsing core that opens abruptly.",
  seconds: 2.7, loop: false, palette: 'lightning', size: [144, 112],
  poster: 0.49, actor: true, draw: stormArt["charge-up"],
})
