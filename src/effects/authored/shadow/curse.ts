import { spellEffect } from '../../repertoire/effect.ts'
import { corona, sigil, ward } from '../../repertoire/fields.ts'
import { vinesOfShade } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'curse', name: 'Curse', category: 'Shadow', status: 'shadow',
  description: "A fine ring of markings tightens around a low shadow cage as echoes climb it.",
  duration: 2.62, release: .39, hits: [.59,.77], power: .84,
  weapon: 'necrostaff', particle: 'ash', style: 'staff',
  cues: [
    [sigil, .22, .85, 'ground', 34, 13],
    [ward, .38, .84, 'target', 26, 5],
    [vinesOfShade, .53, .93, 'ground', 29, 5],
    [corona, .73, .89, 'target', 16, 8],
  ],
})
