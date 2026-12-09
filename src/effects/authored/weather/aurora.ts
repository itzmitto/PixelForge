import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'aurora', name: "Aurora", category: 'Weather',
  description: "Three pleated ribbons of light wind across a starfield.",
  seconds: 12, loop: true, palette: 'leaf', size: [144, 96],
  poster: 0.49, actor: false, draw: weather["aurora"],
})
