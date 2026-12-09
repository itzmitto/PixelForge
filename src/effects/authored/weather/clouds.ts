import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'clouds', name: "Clouds", category: 'Weather',
  description: "Stippled overlapping cloud banks move on a slow continuous loop.",
  seconds: 12, loop: true, palette: 'cloud', size: [144, 96],
  poster: 0.49, actor: false, draw: weather["clouds"],
})
