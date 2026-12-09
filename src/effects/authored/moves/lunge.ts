import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'lunge', name: 'Lunge', gear: 'spear',
  description: "The front foot plants as a long thrust reaches the target.",
  duration: 1.37, power: 1.08,
  strikes: [
    [.55, .31, -.71, -.10, .28, 23],
  ],
})
