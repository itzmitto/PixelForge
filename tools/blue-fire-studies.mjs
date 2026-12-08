import process from 'node:process'
import { join } from 'node:path'
import { spiritFlame } from '../src/effects/blue-fire.ts'
import blueFire from '../src/effects/authored/fire/blue-fire.ts'
import { createRasterRenderer } from '../src/engine/program.ts'
import { root } from './lib/catalog.mjs'
import { record } from './lib/record.mjs'

const studies = [
  ['a-compact', 145, 12, 24, [[-3, -7, 57, 15, 16], [8, -8, 36, 11, -14], [-12, -11, 30, 8, 12]]],
  ['b-arcane', 913, 9, 15, [[-8, -7, 77, 12, -46], [4, -11, 57, 8, -28], [0, -7, 32, 8, 18]]],
  ['c-inferno', 621, 18, 38, [[-3, -8, 62, 18, -17], [-19, -10, 52, 13, 30], [18, -8, 48, 12, -34], [29, -7, 29, 9, 20], [-29, -9, 27, 8, -21]]],
]
const round = Number(process.argv[2])
if (!Number.isInteger(round) || round < 0 || round > 3) throw new Error('Expected study round 0–3')

for (const [label, seed, smoke, sparks, shapes] of studies) {
  const tongues = shapes.map(([x, y, height, width, curl]) => ({ x, y, height, width, curl }))
  const effect = { ...blueFire, seed, program: spiritFlame(tongues, seed, smoke, sparks) }
  const renderer = createRasterRenderer(effect)
  record(effect, i => renderer.render(i).composite(), join(root, 'records', 'blue-fire-studies', `round-${round}`, label), round === 3 ? ['--gif', '--mp4'] : [])
}
