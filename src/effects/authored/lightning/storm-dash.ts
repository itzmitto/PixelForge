import { spellEffect } from '../../repertoire/effect.ts'
import { bolt, crescent } from '../../repertoire/forms.ts'
import { shockwave } from '../../repertoire/fields.ts'

export default spellEffect({
  id: 'storm-dash', name: 'Storm Dash', category: 'Lightning', status: 'lightning',
  description: "The knight closes behind a bolt and sheds a thin shock ring as the blade connects.",
  duration: 1.84, release: .36, hits: [.55], power: 1.15,
  weapon: 'thunderblade', particle: 'arc', style: 'rush',
  cues: [
    [bolt, .32, .56, 'path', 12, 11],
    [crescent, .44, .72, 'path', 22, 5],
    [shockwave, .55, .85, 'ground', 28, 2],
  ],
})
