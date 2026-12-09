import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'scythe-sweep', name: 'Scythe Sweep', gear: 'scythe',
  description: "A hooked head circles in from low guard and lifts away on the far side.",
  duration: 1.64, power: 1.17,
  strikes: [
    [.59, .38, -2.93, .36, 1.49, 18],
  ],
})
