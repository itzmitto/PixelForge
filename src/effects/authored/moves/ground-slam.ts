import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'ground-slam', name: 'Ground Slam', gear: 'stonemaul',
  description: "A stone head drops steeply and rocks its target from the ground up.",
  duration: 1.84, power: 1.23,
  strikes: [
    [.60, .36, -1.98, .82, 1.28, 12],
  ],
})
