import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'rain', name: "Rain", category: 'Weather',
  description: "Long drops lean in the wind and leave small rings beneath them.",
  seconds: 8, loop: true, palette: 'water', size: [144, 96],
  poster: 0.49, actor: false, draw: weather["rain"],
})
