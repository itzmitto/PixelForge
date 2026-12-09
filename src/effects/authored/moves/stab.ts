import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'stab', name: 'Stab', gear: 'arcanedagger',
  description: "A short point drives from the hip with minimal follow-through.",
  duration: 1.03, power: .88,
  strikes: [
    [.55, .25, -.64, -.08, .27, 10],
  ],
})
