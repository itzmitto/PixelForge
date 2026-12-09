import { referenceEffect } from '../../reference/art.ts'
import { stormArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'storm-cloud', name: "Storm cloud", category: 'Lightning',
  description: "Stippled billows flash through slanted rain and a brief forked stroke.",
  seconds: 3, loop: true, palette: 'lightning', size: [144, 112],
  poster: 0.49, actor: false, draw: stormArt["storm-cloud"],
})
