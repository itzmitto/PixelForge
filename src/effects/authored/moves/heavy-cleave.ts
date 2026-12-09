import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'heavy-cleave', name: 'Heavy Cleave', gear: 'greatsword',
  description: "A long high guard gives way to a heavy diagonal impact and slow retraction.",
  duration: 1.73, power: 1.20,
  strikes: [
    [.61, .39, -2.35, .49, 1.6, 15],
  ],
})
