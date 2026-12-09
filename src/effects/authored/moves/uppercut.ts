import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'uppercut', name: 'Uppercut', gear: 'longsword',
  description: "A low crouch drives a rising blade toward the visor.",
  duration: 1.21, power: 1.04,
  strikes: [
    [.54, .30, 1.95, -.29, -1.95, 9],
  ],
})
