import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'ref-blizzard', name: "Blizzard Study", category: 'Weather',
  description: "Fast slanted icy streaks race over a bank of low gray fog.",
  seconds: 8, loop: true, palette: 'ice', size: [144, 96],
  poster: 0.49, actor: false, draw: weather["blizzard"],
})
