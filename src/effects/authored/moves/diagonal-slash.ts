import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'diagonal-slash', name: 'Diagonal Slash', gear: 'katana',
  description: "A raised draw cut travels diagonally across the chest.",
  duration: 1.20, power: .98,
  strikes: [
    [.54, .30, -1.98, .37, 1.28, 12],
  ],
})
