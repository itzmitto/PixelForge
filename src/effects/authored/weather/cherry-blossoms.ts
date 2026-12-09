import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'cherry-blossoms', name: "Cherry blossoms", category: 'Weather',
  description: "Small pink petals turn as they drift across the scene.",
  seconds: 10, loop: true, palette: 'red', size: [144, 96],
  poster: 0.49, actor: false, draw: weather["cherry-blossoms"],
})
