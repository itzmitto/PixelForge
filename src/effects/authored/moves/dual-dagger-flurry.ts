import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'dual-dagger-flurry', name: 'Dual Dagger Flurry', gear: 'twins',
  description: "The front and rear daggers trade three close-range cuts.",
  duration: 1.91, power: .92,
  strikes: [
    [.36, .24, -2.24, -.12, .8, 11, 0],
    [.56, .15, 1.92, .17, -1, 18, 1],
    [.76, .17, -2.1, -.22, .81, 19, 0],
  ],
})
