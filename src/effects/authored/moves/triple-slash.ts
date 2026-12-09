import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'triple-slash', name: 'Triple Slash', gear: 'longsword',
  description: "Three shortened cuts alternate before a deep final swing.",
  duration: 1.94, power: .86,
  strikes: [
    [.34, .24, -2.29, -.18, .87, 9],
    [.55, .18, 1.86, .13, -.86, 12],
    [.76, .18, -1.57, .32, 1.23, 16],
  ],
})
