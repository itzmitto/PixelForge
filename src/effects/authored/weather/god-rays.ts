import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'god-rays', name: "God rays", category: 'Weather',
  description: "Thin columns of warm light shift over illuminated dust.",
  seconds: 10, loop: true, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: weather["god-rays"],
})
