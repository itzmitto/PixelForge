import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'sword-combo', name: 'Sword Combo', gear: 'flameblade',
  description: "A short opening cut, a return, and a committed final arc form a three-hit phrase.",
  duration: 2.20, power: 1.10,
  strikes: [
    [.34, .22, -2.08, -.14, .86, 11],
    [.54, .16, 2.12, -.23, -1.19, 16],
    [.78, .21, -2.66, .35, 1.49, 24],
  ],
})
