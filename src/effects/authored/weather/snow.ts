import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'snow', name: "Snow", category: 'Weather',
  description: "Wide flakes fall slower than the small background flecks.",
  seconds: 12, loop: true, palette: 'ice', size: [144, 96],
  poster: 0.49, actor: false, draw: weather["snow"],
})
