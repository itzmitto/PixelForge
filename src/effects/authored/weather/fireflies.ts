import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'fireflies', name: "Fireflies", category: 'Weather',
  description: "Distant pinpricks brighten and dim while their paths overlap.",
  seconds: 12, loop: true, palette: 'leaf', size: [144, 96],
  poster: 0.49, actor: false, draw: weather["fireflies"],
})
