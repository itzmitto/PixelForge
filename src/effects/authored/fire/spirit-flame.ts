import { referenceEffect } from '../../reference/art.ts'
import { fireEnvironment } from '../../reference/environment.ts'

export default referenceEffect({
  id: 'spirit-flame', name: "Spirit flame", category: 'Fire',
  description: "An empty blue flame floats above the floor and sheds cold sparks.",
  seconds: 3, loop: true, palette: 'ice', size: [128, 112],
  poster: 0.49, actor: false, draw: fireEnvironment["spirit-flame"],
})
