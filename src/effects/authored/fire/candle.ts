import { referenceEffect } from '../../reference/art.ts'
import { fireEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'candle', name: "Candle", category: 'Fire',
  description: "A wax taper throws a tiny flame above the dish while a bead runs down one side.",
  seconds: 4, loop: true, palette: 'sun', size: [128, 112],
  poster: 0.49, actor: false, draw: fireEnvironment["candle"],
})
