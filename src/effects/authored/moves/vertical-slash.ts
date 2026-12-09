import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'vertical-slash', name: 'Vertical Slash', gear: 'greatsword',
  description: "An overhand drop carries the full weight of the blade through the target.",
  duration: 1.43, power: 1.12,
  strikes: [
    [.58, .35, -2.18, .73, 1.56, 13],
  ],
})
