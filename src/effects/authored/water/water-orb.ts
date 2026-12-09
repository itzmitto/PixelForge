import { referenceEffect } from '../../reference/art.ts'
import { waterEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'water-orb', name: "Water orb", category: 'Water',
  description: "A floating water sphere sheds small drops into a shallow pool.",
  seconds: 3, loop: true, palette: 'water', size: [144, 112],
  poster: 0.49, actor: false, draw: waterEnvironment["water-orb"],
})
