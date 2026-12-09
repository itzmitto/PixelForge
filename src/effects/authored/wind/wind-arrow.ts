import { spellEffect } from '../../repertoire/effect.ts'
import { arrow, lance } from '../../repertoire/projectiles.ts'
import { shockwave } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'wind-arrow', name: 'Wind Arrow', category: 'Wind', status: 'wind',
  description: "An arrow follows a bent launch path, with a second curve of pale displaced air.",
  duration: 1.95, release: .39, hits: [.66], power: 1.03,
  weapon: 'longbow', particle: 'trail', style: 'onehand',
  cues: [
    [arrow, .39, .66, 'path', 28, 12],
    [lance, .44, .66, 'path', 9, 12],
    [shockwave, .65, .92, 'ground', 33, 2],
  ],
})
