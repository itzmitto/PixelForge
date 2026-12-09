import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'egg-hatch', name: "Egg hatch", category: 'Spawn & Death',
  description: "A speckled shell opens as warm light spills between two halves.",
  seconds: 3.1, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: false, draw: spawn["egg-hatch"],
})
