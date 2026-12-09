import { spellEffect } from '../../repertoire/effect.ts'
import { crescent } from '../../repertoire/forms.ts'
import { mist, weather } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'corrosive-slash', name: 'Corrosive Slash', category: 'Poison', status: 'poison',
  description: "A green cut leaves a floor stain and a delayed spray of droplets.",
  duration: 1.84, release: .39, hits: [.54], power: 1.04,
  weapon: 'poison', particle: 'cloud', style: 'sweep',
  cues: [
    [crescent, .38, .69, 'path', 31, 5],
    [mist, .50, .93, 'ground', 27, 10],
    [weather, .55, .88, 'target', 25, 23],
  ],
})
