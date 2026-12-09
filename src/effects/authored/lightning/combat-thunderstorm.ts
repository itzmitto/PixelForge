import { spellEffect } from '../../repertoire/effect.ts'
import { mist, shockwave, weather } from '../../repertoire/fields.ts'
import { cascade } from '../../repertoire/forms.ts'

export default spellEffect({
  id: 'combat-thunderstorm', name: 'Thunderstorm (Combat)', category: 'Lightning', status: 'lightning',
  description: "A cloud bank flashes between repeated downbolts and trailing diagonal rain.",
  duration: 3.30, release: .35, hits: [.52,.63,.77], power: 1.25,
  weapon: 'lightningstaff', particle: 'arc', style: 'staff',
  cues: [
    [mist, .21, .88, 'sky', 41, 11],
    [weather, .32, .91, 'target', 39, 36],
    [cascade, .40, .85, 'target', 44, 6],
    [shockwave, .53, .90, 'ground', 39, 2],
  ],
})
