import { referenceEffect } from '../../reference/art.ts'
import { magicArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'thunder-funnel', name: 'Thunder Funnel', category: 'Nature',
  description: 'A moving wind funnel carries leaves in depth and flickers with sudden arcs near its crown.',
  seconds: 2, loop: true, palette: 'wind', size: [144, 112], draw: magicArt['thunder-funnel'],
})
