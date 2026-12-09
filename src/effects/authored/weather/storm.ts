import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'storm', name: "Storm", category: 'Weather',
  description: "A low cloud bank breaks into rain and brief forked strikes.",
  seconds: 10, loop: true, palette: 'lightning', size: [144, 96],
  poster: 0.49, actor: false, draw: weather["storm"],
})
