import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'double-slash', name: 'Double Slash', gear: 'longsword',
  description: "Two opposed cuts land on separate beats.",
  duration: 1.57, power: .90,
  strikes: [
    [.41, .26, -2.47, -.15, 1.14, 9],
    [.69, .19, 1.74, .19, -1.01, 12],
  ],
})
