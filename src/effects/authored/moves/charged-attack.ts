import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'charged-attack', name: 'Charged Attack', gear: 'thunderhammer',
  description: "An extended high wind-up gives way to a short heavy swing and a powerful stop.",
  duration: 2.07, power: 1.33,
  strikes: [
    [.68, .47, -2.31, .53, 1.33, 14],
  ],
})
