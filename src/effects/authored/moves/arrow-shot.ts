import { spellEffect } from '../../repertoire/effect.ts'
import { arrow } from '../../repertoire/projectiles.ts'
import { corona } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'arrow-shot', name: 'Ironwind Shot', category: 'Moves', status: 'physical',
  description: "A single arrow releases from a fully drawn bow, lands and trails short sparks.",
  duration: 2.1, release: 0.44, hits: [0.68], power: 0.96,
  weapon: 'longbow', particle: 'spark', style: 'onehand',
  cues: [
    [arrow, .44, .68, 'path', 27, 9],
    [corona, .67, .89, 'target', 21, 9],
  ],
})
