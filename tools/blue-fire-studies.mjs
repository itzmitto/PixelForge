import { join } from 'node:path'
import { spiritFlame } from '../src/effects/blue-fire.ts'
import blueFire from '../src/effects/authored/fire/blue-fire.ts'
import { createRasterRenderer } from '../src/engine/program.ts'
import { root } from './lib/catalog.mjs'
import { record } from './lib/record.mjs'

const studies = [
  ['b-arcane', 913, 9, 15, ['#12133e', '#24328c', '#334fd2', '#368ff0', '#8eecff', '#e7fcff'], [
    [-7, -7, 77, 12, -37], [5, -12, 47, 8, 26], [-6, -13, 30, 7, -20],
  ]],
  ['c-inferno', 621, 18, 31, ['#171137', '#292484', '#2849cf', '#11a0e2', '#57d7ff', '#e4fbff'], [
    [-10, -8, 67, 19, -25], [-19, -14, 43, 13, 33], [12, -15, 58, 13, -35], [24, -10, 34, 10, 19], [-26, -13, 25, 7, -16],
  ]],
]
const directory = join(root, 'records', 'blue-fire-studies', 'round-3')

save('a-compact', blueFire)
for (const [label, seed, smoke, sparks, palette, shapes] of studies) {
  const tongues = shapes.map(([x, y, height, width, curl]) => ({ x, y, height, width, curl }))
  save(label, { ...blueFire, palette, seed, program: spiritFlame(tongues, seed, smoke, sparks) })
}

function save(label, effect) {
  const renderer = createRasterRenderer(effect)
  record(effect, i => renderer.render(i).composite(), join(directory, label), ['--gif', '--mp4'])
}
