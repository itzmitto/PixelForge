import { spellEffect } from '../../repertoire/effect.ts'
import { corona, mist, shockwave, sigil } from '../../repertoire/fields.ts'
import { meteor } from '../../repertoire/projectiles.ts'
import { fault } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'meteor-strike', name: 'Meteor Strike', category: 'Fire', status: 'fire',
  description: "A ground seal guides one cracked meteor into a bright fault ring and lifting smoke.",
  duration: 3.20, release: .40, hits: [.66], power: 1.82,
  weapon: 'firestaff', particle: 'ember', style: 'staff',
  cues: [
    [sigil, .13, .67, 'ground', 42, 9],
    [meteor, .40, .66, 'sky', 20, 34],
    [fault, .65, .91, 'ground', 46, 8],
    [shockwave, .66, .94, 'ground', 49, 3],
    [mist, .69, .97, 'ground', 35, 12],
    [corona, .65, .81, 'target', 25, 10],
  ],
})
