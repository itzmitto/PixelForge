import { referenceEffect } from '../../reference/art.ts'
import { stormArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'plasma-ball', name: "Plasma ball", category: 'Lightning',
  description: "Filaments jump between the core and the walls of a glass globe.",
  seconds: 3, loop: true, palette: 'lightning', size: [144, 112],
  poster: 0.49, actor: false, draw: stormArt["plasma-ball"],
})
