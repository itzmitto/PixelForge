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

const refinements = [
  [
    [[-2, -8, 53, 17, 15], [6, -12, 36, 10, -12], [-9, -13, 27, 8, 14]],
    [[-7, -7, 74, 13, -39], [3, -13, 46, 8, -16], [-2, -8, 36, 9, 17]],
    [[-5, -8, 65, 20, -19], [-13, -11, 48, 15, 29], [16, -12, 54, 14, -29], [22, -9, 26, 10, 12], [-24, -10, 23, 9, -18]],
  ],
  [
    [[-4, -8, 56, 17, 15], [8, -11, 34, 11, -16], [-12, -14, 33, 8, 15], [6, -23, 24, 5, -12]],
    [[-7, -7, 74, 14, -33], [3, -13, 49, 9, 21], [0, -9, 25, 8, -17]],
    [[-9, -8, 62, 18, -20], [-19, -13, 46, 13, 34], [10, -13, 53, 14, -37], [21, -11, 41, 12, 21], [-27, -10, 25, 9, -15]],
  ],
  [
    [[-4, -8, 58, 18, 19], [6, -12, 39, 11, -16], [-12, -16, 29, 8, 14], [6, -23, 24, 4, -12]],
    [[-7, -7, 77, 12, -37], [5, -12, 47, 8, 26], [-6, -13, 30, 7, -20]],
    [[-10, -8, 67, 19, -25], [-19, -14, 43, 13, 33], [12, -15, 58, 13, -35], [24, -10, 34, 10, 19], [-26, -13, 25, 7, -16]],
  ],
]

for (const [index, [label, seed, smoke, sparks, initial]] of studies.entries()) {
  const shapes = refinements[round - 1]?.[index] ?? initial
  const tongues = shapes.map(([x, y, height, width, curl]) => ({ x, y, height, width, curl }))
  const palette = round === 3 && index === 1
    ? ['#12133e', '#24328c', '#334fd2', '#368ff0', '#8eecff', '#e7fcff']
    : round === 3 && index === 2
      ? ['#171137', '#292484', '#2849cf', '#11a0e2', '#57d7ff', '#e4fbff']
      : blueFire.palette
  const effect = { ...blueFire, palette, seed, program: spiritFlame(tongues, seed, smoke, round === 3 && index === 2 ? 31 : sparks) }
  const renderer = createRasterRenderer(effect)
  record(effect, i => renderer.render(i).composite(), join(root, 'records', 'blue-fire-studies', `round-${round}`, label), round === 3 ? ['--gif', '--mp4'] : [])
}
