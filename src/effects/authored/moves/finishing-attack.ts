import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'finishing-attack', name: 'Finishing Attack', gear: 'executioner',
  description: "A held executioner's wind-up gives way to a single deep full-body cleave.",
  duration: 2.12, power: 1.49,
  strikes: [
    [.66, .42, -2.49, .47, 1.54, 24],
  ],
})
