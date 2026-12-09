import { referenceEffect } from '../../reference/art.ts'
import { explosions } from '../../reference/impact.ts'

export default referenceEffect({
  id: 'smoke-bomb', name: "Smoke bomb", category: 'Explosions',
  description: "A small canister leaks a low blanket of dark rolling smoke.",
  seconds: 5, loop: false, palette: 'fire', size: [144, 112],
  poster: 0.49, actor: false, draw: explosions["smoke-bomb"],
})
