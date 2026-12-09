import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'falling-attack', name: 'Falling Attack', gear: 'warhammer',
  description: "A high leap turns into a descending hammer strike and a grounded recovery.",
  duration: 1.87, power: 1.22, airborne: 27,
  strikes: [
    [.63, .34, -2.68, .7, 1.57, 17],
  ],
})
