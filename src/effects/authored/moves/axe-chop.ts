import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'axe-chop', name: 'Axe Chop', gear: 'battleaxe',
  description: "An axe swings down from an offset, tightly braced stance.",
  duration: 1.52, power: 1.14,
  strikes: [
    [.55, .33, -2.63, .43, 1.31, 13],
  ],
})
