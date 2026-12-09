import { referenceEffect } from '../../reference/art.ts'
import { spawn } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'coin-drop', name: "Coin drop", category: 'Spawn & Death',
  description: "Gold coins arc up through smoke and settle on the ground.",
  seconds: 3, loop: false, palette: 'arcane', size: [128, 112],
  poster: 0.49, actor: false, draw: spawn["coin-drop"],
})
