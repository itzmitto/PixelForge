import { meleeEffect } from '../../repertoire/effect.ts'

export default meleeEffect({
  id: 'reverse-slash', name: 'Reverse Slash', gear: 'katana',
  description: "A low rear-hand draw snaps back high across the target.",
  duration: 1.17, power: .97,
  strikes: [
    [.53, .30, 2.38, -.24, -1.35, 8],
  ],
})
