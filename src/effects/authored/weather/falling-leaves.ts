import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'falling-leaves', name: "Falling leaves", category: 'Weather',
  description: "Leaves turn edge-on as the wind sends them diagonally downward.",
  seconds: 10, loop: true, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: weather["falling-leaves"],
})
