import { spellEffect } from '../../repertoire/effect.ts'
import { serpent } from '../../repertoire/forms.ts'
import { beam } from '../../repertoire/projectiles.ts'
import { mist } from '../../repertoire/fields.ts'
import { pillar } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'dragon-breath', name: 'Dragon Breath', category: 'Fire', status: 'fire',
  description: "A rising dragon head precedes a widening sheet of hot air and a scorched wake.",
  duration: 2.65, release: .38, hits: [.54,.67], power: 1.12,
  weapon: 'none', particle: 'ember', style: 'twohand',
  cues: [
    [serpent, .38, .54, 'path', 16, 13],
    [beam, .48, .74, 'path', 15, 7],
    [mist, .54, .92, 'ground', 35, 9],
    [pillar, .59, .87, 'ground', 31, 4],
  ],
})
