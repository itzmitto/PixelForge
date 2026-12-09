import { spellEffect } from '../../repertoire/effect.ts'
import { stoneShot } from '../../repertoire/projectiles.ts'
import { corona, mist } from '../../repertoire/fields.ts'
import { fault } from '../../repertoire/terrain.ts'

export default spellEffect({
  id: 'rock-throw', name: 'Rock Throw', category: 'Earth', status: 'earth',
  description: "An irregular stone banks across the stage and shatters into grounded debris.",
  duration: 1.97, release: .37, hits: [.63], power: 1.18,
  weapon: 'stonemaul', particle: 'debris', style: 'staff',
  cues: [
    [stoneShot, .37, .63, 'path', 11, 25],
    [corona, .63, .81, 'target', 20, 8],
    [fault, .63, .94, 'ground', 29, 5],
    [mist, .65, .93, 'ground', 20, 7],
  ],
})
