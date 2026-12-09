import { spellEffect } from '../../repertoire/effect.ts'
import { ward, weather } from '../../repertoire/fields.ts'
import { beam } from '../../repertoire/projectiles.ts'
import { pillar } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'hydro-blast', name: 'Hydro Blast', category: 'Water', status: 'water',
  description: "A narrowed flow shoots through two widening sections before a column of spray bursts back.",
  duration: 2.28, release: .42, hits: [.55,.67], power: 1.12,
  weapon: 'none', particle: 'droplet', style: 'onehand',
  cues: [
    [ward, .24, .46, 'source', 13, 7],
    [beam, .42, .73, 'path', 11, 14],
    [pillar, .52, .81, 'ground', 28, 4],
    [weather, .63, .93, 'target', 23, 23],
  ],
})
