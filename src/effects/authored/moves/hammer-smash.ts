import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'hammer-smash', name: 'Hammer Smash', gear: 'warhammer',
  description: "A top-heavy hammer loads behind the helmet and crushes down through the target.",
  duration: 1.71, power: 1.29,
  strikes: [
    [.57, .35, -2.42, .74, 1.48, 15],
  ],
})
