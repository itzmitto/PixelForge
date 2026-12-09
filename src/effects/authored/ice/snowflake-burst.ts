import { referenceEffect } from '../../reference/art.ts'
import { iceArt } from '../../reference/elemental.ts'

export default referenceEffect({
  id: 'snowflake-burst', name: "Snowflake burst", category: 'Ice',
  description: "Six-armed flakes spin outward along a flattened wave.",
  seconds: 3.2, loop: false, palette: 'ice', size: [144, 112],
  poster: 0.49, actor: false, draw: iceArt["snowflake-burst"],
})
