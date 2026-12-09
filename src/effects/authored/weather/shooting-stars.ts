import { referenceEffect } from '../../reference/art.ts'
import { weather } from '../../reference/weather.ts'

export default referenceEffect({
  id: 'shooting-stars', name: "Shooting stars", category: 'Weather',
  description: "Transient diagonal streaks cross a dimly twinkling sky.",
  seconds: 10, loop: true, palette: 'arcane', size: [144, 96],
  poster: 0.37, actor: false, draw: weather["shooting-stars"],
})
