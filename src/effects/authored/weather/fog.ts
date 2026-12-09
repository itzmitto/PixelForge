import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'fog', name: "Fog", category: 'Weather',
  description: "Opposing layers of mist move close to the floor.",
  seconds: 12, loop: true, palette: 'cloud', size: [144, 96],
  poster: 0.49, actor: false, draw: weather["fog"],
})
