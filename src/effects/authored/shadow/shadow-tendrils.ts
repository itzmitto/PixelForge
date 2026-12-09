import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'shadow-tendrils', name: "Shadow tendrils", category: 'Shadow',
  description: "Hooked black tendrils lash up from a shallow pool.",
  seconds: 3.2, loop: false, palette: 'shadow', size: [128, 112],
  poster: 0.49, actor: false, draw: magicArt["shadow-tendrils"],
})
