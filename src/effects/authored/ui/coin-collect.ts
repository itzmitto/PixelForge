import { referenceEffect } from '../../reference/art.ts'
import { ui } from '../../reference/interface.ts'

export default referenceEffect({
  id: 'coin-collect', name: "Coin collect", category: 'UI',
  description: "Spinning coins follow a rising arc past a reward number.",
  seconds: 2.45, loop: false, palette: 'sun', size: [144, 96],
  poster: 0.49, actor: false, draw: ui["coin-collect"],
})
