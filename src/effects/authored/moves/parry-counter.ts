import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'parry-counter', name: 'Parry Counter', gear: 'longsword',
  description: "A rising deflection meets the guard and returns through an exposed opening.",
  duration: 1.58, power: 1.05,
  strikes: [
    [.34, .21, 1.42, -.27, -1.24, 2],
    [.65, .22, -2.22, .2, 1.22, 17],
  ],
})
