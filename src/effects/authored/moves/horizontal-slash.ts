import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'horizontal-slash', name: 'Horizontal Slash', gear: 'longsword',
  description: "A shoulder-led flat cut with a planted front foot.",
  duration: 1.22, power: 1.00,
  strikes: [
    [.53, .31, -2.62, -.06, .98, 9],
  ],
})
