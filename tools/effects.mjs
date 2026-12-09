import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import { authoredRoot, generateCatalog, root, slug } from './lib/catalog.mjs'
import { record } from './lib/record.mjs'
import { check, sampler } from './lib/sample.mjs'

const [command, reference, ...flags] = process.argv.slice(2)
const key = category => category === 'Spawn & Death' ? 'spawn' : category === 'Sci-fi' ? 'scifi' : category.toLowerCase()
const nameOf = id => id.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ')

try {
  generateCatalog()
  const { effects, elements, categories, canonicalEffectId } = await import('../src/effects/catalog.ts')
  const ids = new Set()
  for (const effect of effects) {
    if (!slug.test(effect.id) || ids.has(effect.id)) throw new Error(`Invalid or duplicate ID: ${effect.id}`)
    if (!elements.includes(effect.category) || !effect.tags.every(tag => categories.includes(tag))) throw new Error(`Invalid category or tags: ${effect.id}`)
    ids.add(effect.id)
  }
  if (command === 'list') {
    if (reference) throw new Error('Usage: npm run effect:list')
    for (const effect of effects) console.log(`${key(effect.category)}/${effect.id}`)
  } else {
    const parts = reference?.split('/') ?? []
    const [folder, id] = parts
    if (parts.length !== 2 || !parts.every(part => slug.test(part))) throw new Error('Expected category/effect-id')
    const category = elements.find(item => key(item) === folder)
    if (!category) throw new Error(`Unknown primary category: ${folder}`)
    const allowed = command === 'new' ? ['--loop'] : command === 'render' ? ['--gif', '--mp4', '--all', '--characters'] : command === 'check' ? ['--characters'] : []
    if (flags.some(flag => !allowed.includes(flag))) throw new Error(`Supported flags: ${allowed.join(', ')}`)
    if (command === 'new') {
      if (ids.has(id)) throw new Error(`Effect ID already exists: ${id}`)
      const dir = join(authoredRoot, folder)
      mkdirSync(dir, { recursive: true })
      const loop = flags.includes('--loop')
      const file = join(dir, `${id}.ts`)
      writeFileSync(file, template(id, category, loop), { flag: 'wx' })
      generateCatalog()
      console.log(file)
    } else {
      const effect = effects.find(item => item.id === canonicalEffectId(id) && item.category === category)
      if (!effect) throw new Error(`Unknown effect: ${reference}`)
      const characters = flags.includes('--characters')
      if (characters && !effect.characters) throw new Error('This effect has no character layer')
      if (command === 'check') console.log(`${reference}: ${check(effect, { characters })}`)
      else if (command === 'render') {
        const renderer = sampler(effect, { characters })
        const output = join(root, 'records', folder, effect.id + (characters ? '-characters' : ''))
        record(effect, i => renderer.render(i).composite(), output, flags)
        console.log(output)
      } else throw new Error(`Unknown command: ${command}`)
    }
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}

function template(id, category, loop) {
  return `import type { AuthoredEffect } from '../../catalog.ts'

export default {
  id: '${id}',
  name: '${nameOf(id)}',
  category: '${category}',
  tags: [],
  description: 'An evolving field of energy.',
  size: [64, 64],
  origin: [32, 32],
  seed: 17,
  span: 1,
  frames: ${loop ? 90 : 30},
  poster: ${loop ? 22 : 12},
  loop: ${loop},
  palette: ['#161438', '#392b75', '#6a4ed1', '#a97df2', '#e4b7ff', '#fff7ff'],
  program: {
    draw(p, phase, layer, colors) {
      if (layer === 'back'${loop ? '' : ' || phase >= 0.96'}) return
      const radius = ${loop ? '11 + 4 * Math.sin(Math.PI * 2 * phase)' : '2 + 19 * Math.sin(Math.PI * phase)'}
      p.polygon([[0, -radius], [radius, 0], [0, radius], [-radius, 0]], colors[2])
      p.line([0, -radius / 2], [0, radius / 2], colors[5])
      p.glow(0, 0, radius, radius, [100, 54, 255], 0.22)
    },
  },
} satisfies AuthoredEffect
`
}
