import { spellEffect } from '../../repertoire/effect.ts'
import { lance } from '../../repertoire/projectiles.ts'
import { crescent } from '../../repertoire/forms.ts'
import { shockwave } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'wind-blade', name: 'Wind Blade', category: 'Wind', status: 'wind',
  description: "A narrow slicing edge leads a thin air spear and goes out in an open ring.",
  duration: 1.73, release: .36, hits: [.60], power: .92,
  weapon: 'none', particle: 'trail', style: 'onehand',
  cues: [
    [lance, .36, .61, 'path', 13, 7],
    [crescent, .43, .71, 'path', 26, 3],
    [shockwave, .60, .91, 'ground', 26, 2],
  ],
})
