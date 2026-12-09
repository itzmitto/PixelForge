import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'dash-strike', name: 'Dash Strike', gear: 'katana',
  description: "A sharp step and edge release carry through the opponent's guard.",
  duration: 1.28, power: 1.03,
  strikes: [
    [.52, .33, -2.73, .02, 1.42, 25],
  ],
})
