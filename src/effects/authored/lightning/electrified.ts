import { referenceEffect } from '../../reference/art.ts'
import { condition } from '../../reference/condition.ts'

export default referenceEffect({
  id: 'electrified', name: "Electrified", category: 'Lightning',
  description: "Fast branching arcs crawl across the knight and discharge at the ground.",
  seconds: 2, loop: true, palette: 'lightning', size: [144, 112],
  poster: 0.49, actor: true, draw: condition["electrified"],
})
