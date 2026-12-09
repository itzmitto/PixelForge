import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'shield-bash', name: 'Shield Bash', gear: 'shield',
  description: "The shield stays square as the knight leans in shoulder first.",
  duration: 1.26, power: 1.18,
  strikes: [
    [.52, .27, -.53, .03, .35, 18],
  ],
})
