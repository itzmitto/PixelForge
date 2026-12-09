import { referenceEffect } from '../../reference/art.ts'
import { technology } from '../../reference/technology.ts'

export default referenceEffect({
  id: 'emp-blast', name: "EMP blast", category: 'Sci-fi',
  description: "A ground charge opens a broad scanline bubble and sheds two shock fronts.",
  seconds: 3.2, loop: false, palette: 'neon', size: [144, 112],
  poster: 0.49, actor: false, draw: technology["emp-blast"],
})
