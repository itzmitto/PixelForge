import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { effects } from '../src/effects/catalog.ts'
import { animationEffect } from '../src/effects/repertoire/effect.ts'
import { animations } from '../src/characters/animations/catalog.ts'
import { legacyCharacterIds } from '../src/characters/knights.ts'
import { targets } from '../src/characters/targets.ts'
import { arsenal } from '../src/weapons/catalog.ts'
import { drawGear } from '../src/weapons/geometry.ts'
import { CombatParticles } from '../src/engine/combat/particles.ts'
import { standardCombat } from '../src/engine/combat/settings.ts'
import { statusPalette } from '../src/engine/combat/scene.ts'
import { createAtlas, standardExport } from '../src/engine/export/atlas.ts'
import { encodePNG } from './lib/png.mjs'
import { root } from './lib/catalog.mjs'

const groups = ['characters', 'weapons', 'spells', 'impacts', 'targets', 'combat', 'particles']
const inputs = process.argv.slice(2)
const selected = new Set(inputs.filter(arg=>arg.startsWith('--id=')).map(arg=>arg.slice(5)))
const requested = inputs.filter(arg=>!arg.startsWith('--id='))
if (requested.some(group => !groups.includes(group))) throw new Error(`Choose from ${groups.join(', ')}`)
const enabled = new Set(requested.length ? requested : groups)
const options = { ...standardExport, timing: 'native', mode: 'pair', columns: 8 }
const folder = join(root, 'public/sprites')
let produced = 0

function save(group, effect, view, exportOptions, outputName) {
  if (!enabled.has(group) || selected.size && !selected.has(outputName ?? effect.id)) return
  const atlas = createAtlas(effect, view, { ...options, ...exportOptions })
  const { width, height } = atlas.layout
  const rgba = new Uint8ClampedArray(width * height * 4)
  let visible = false
  let animated = false
  let first
  for (let i = 0; i < atlas.count; i++) {
    const cell = atlas.render(i)
    first ??= cell.slice()
    const { frame } = atlas.metadata.frames[i]
    visible ||= cell.some((value, j) => j % 4 === 3 && value > 0)
    animated ||= cell.some((value, j) => value !== first[j])
    for (let y = 0; y < frame.h; y++) {
      rgba.set(cell.subarray(y * frame.w * 4, (y + 1) * frame.w * 4), ((y + frame.y) * width + frame.x) * 4)
    }
  }
  assert.ok(visible && (animated || atlas.count === 1), `Expected visible animated pixels for ${effect.id}`)
  assert.equal(atlas.metadata.frames.reduce((sum, frame) => sum + frame.duration, 0), Math.round(atlas.metadata.meta.pixelforge.duration * 1000))
  const output = join(folder, group)
  mkdirSync(output, { recursive: true })
  const name = outputName ?? atlas.name
  atlas.metadata.meta.image = name + '.png'
  writeFileSync(join(output, name + '.png'), encodePNG(width, height, rgba))
  writeFileSync(join(output, name + '.json'), JSON.stringify(atlas.metadata))
  produced++
}

for (const effect of effects) {
  if (effect.combat?.spell) save('spells', effect, {}, { set: 'spell' }, effect.id)
  if (effect.combat?.melee) save('combat', effect, { combat: standardCombat }, {}, effect.id)
}

for (const id of Object.keys(animations)) {
  save('characters', animationEffect(id), {}, { set: 'character', width: 224, height: 128 }, 'iron-' + id.toLowerCase())
}
for (const id of legacyCharacterIds) {
  if (id !== 'iron') save('characters', animationEffect('idle'), { combat: { ...standardCombat, knight: id } },
    { set: 'character', width: 224, height: 128 }, id + '-idle')
}

const hammer = effects.find(item => item.id === 'hammer-smash')
assert.ok(hammer)
for (const target of Object.keys(targets)) {
  save('targets', hammer, { combat: { ...standardCombat, target } }, { set: 'target' }, target + '-impact')
}
for (const [id, effectId] of [['edge', 'horizontal-slash'], ['blunt', 'hammer-smash'], ['critical', 'critical-strike']]) {
  const effect = effects.find(item => item.id === effectId)
  assert.ok(effect)
  save('impacts', effect, {}, { set: 'front' }, id + '-impact')
}

for (const [id, gear] of Object.entries(arsenal)) {
  const effect = {
    id: 'weapon-' + id, name: gear.name, category: 'Moves', tags: [], description: gear.name,
    size: [112,112], origin: [56,56], frames: 30, poster: 6, loop: true, seed: 1, span: 1,
    palette: statusPalette[gear.element ?? 'physical'],
    program: { draw(p, phase, layer) {
      if (layer === 'front') drawGear(p, gear, [0,0], phase * Math.PI * 2, 1, (1 - Math.cos(phase * Math.PI * 2)) * .4, phase);
    } },
  }
  save('weapons', effect, {}, { fps: 12, columns: 6 }, id)
}

for (const [kind, element] of [['spark','physical'],['smoke','fire'],['ice','ice'],['leaf','nature'],['arc','lightning'],['droplet','water']]) {
  const effect = {
    id: 'particle-' + kind, name: kind, category: 'Moves', tags: [], description: kind,
    size: [96,72], origin: [48,57], frames: 26, poster: 6, loop: false, seed: 31, span: 1,
    palette: statusPalette[element],
    program: { create(seed) {
      const field = new CombatParticles()
      field.burst(kind,[0,-17],19,.9,1,seed)
      return { step: dt => field.step(dt), draw: (p,_phase,layer,palette) => field.draw(p,layer,palette) }
    } },
  }
  save('particles', effect, {}, { fps:24,columns:7 }, kind)
}
console.log(`Generated ${produced} PNG atlases and ${produced} JSON files in public/sprites.`)
