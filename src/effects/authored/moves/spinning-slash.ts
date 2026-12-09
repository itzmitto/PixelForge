import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'spinning-slash', name: 'Spinning Slash', gear: 'greatsword',
  description: "A wide circular swing opens from an extreme back guard.",
  duration: 1.66, power: 1.15,
  strikes: [
    [.61, .39, -3.39, .14, 2.93, 19],
  ],
})
