import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'critical-strike', name: 'Critical Strike', gear: 'poison',
  description: "A tight dagger thrust hits quickly and recoils almost along the same line.",
  duration: 1.12, power: 1.31,
  strikes: [
    [.53, .28, -1.3, -.08, .31, 18],
  ],
})
