import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'aerial-attack', name: 'Aerial Attack', gear: 'longsword',
  description: "The knight leaves the floor and cuts through the apex of a jump.",
  duration: 1.53, power: 1.02, airborne: 21,
  strikes: [
    [.56, .31, -2.48, .2, 1.04, 18],
  ],
})
