import { spellEffect } from '../../repertoire/effect.ts'
import { shockwave, sigil, weather } from '../../repertoire/fields.ts'
import { pillar } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'rain-burst', name: 'Rain Burst', category: 'Water', status: 'water',
  description: "A raised water ring releases a sudden shower, with two lines of rising splash caps.",
  duration: 2.38, release: .30, hits: [.56,.72], power: .84,
  weapon: 'none', particle: 'droplet', style: 'onehand',
  cues: [
    [sigil, .22, .58, 'ground', 34, 10],
    [weather, .31, .87, 'target', 42, 43],
    [pillar, .53, .77, 'ground', 22, 6],
    [shockwave, .58, .89, 'ground', 35, 2],
  ],
})
