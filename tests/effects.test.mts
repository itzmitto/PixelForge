import assert from 'node:assert/strict'
import { test } from 'node:test'
import { categories, effects, elements, filterEffects } from '../src/effects/catalog.ts'
import { frameAt } from '../src/engine/playback.ts'
import type { Simulation } from '../src/engine/program.ts'
import { createRasterRenderer } from '../src/engine/program.ts'
import { FPS, renderFrame } from '../src/engine/pixels.ts'

type Effect = (typeof effects)[number]

function sample(effect: Effect, frame: number) {
  if ('program' in effect) {
    const raster = createRasterRenderer(effect).render(frame)
    assert.equal(raster.invalid, 0, effect.name)
    assert.equal(raster.outside, 0, effect.name)
    return raster.composite()
  }
  const [width, height] = effect.size
  const buffer = new Uint8Array(width * height)
  const context = {
    imageSmoothingEnabled: true,
    fillStyle: '',
    clearRect() { buffer.fill(0) },
    fillRect(x: number, y: number, span: number, depth: number) {
      assert.ok([x, y, span, depth].every(Number.isInteger), effect.name)
      const left = Math.max(0, x)
      const right = Math.min(x + span, width)
      if (left >= right) return
      for (let row = Math.max(0, y); row < Math.min(y + depth, height); row++) {
        buffer.fill(1, row * width + left, row * width + right)
      }
    },
  }
  renderFrame(context as unknown as CanvasRenderingContext2D, effect.draw, frame, effect.frames, effect.palette, effect.size)
  assert.equal(context.imageSmoothingEnabled, false)
  return buffer
}

test('catalog IDs and names are unique and primary categories and tags are valid', () => {
  assert.equal(new Set(effects.map(effect => effect.id)).size, effects.length)
  assert.equal(new Set(effects.map(effect => effect.name)).size, effects.length)
  for (const effect of effects) {
    assert.ok(elements.includes(effect.category), effect.name)
    assert.ok(effect.tags.every(tag => categories.includes(tag)), effect.name)
    assert.ok(effect.size.every(size => Number.isInteger(size) && size > 0), effect.name)
  }
  for (const category of elements) {
    assert.ok(filterEffects(category).some(effect => effect.category === category), category)
  }
})

test('every effect renders deterministic representative frames and a changing silhouette', () => {
  for (const effect of effects) {
    const poster = sample(effect, effect.poster)
    assert.ok(poster.some(Boolean), effect.name)
    assert.deepEqual(poster, sample(effect, effect.poster), effect.name)
    let changed = false
    for (let index = 0; index < effect.frames; index++) {
      const frame = sample(effect, index)
      changed ||= frame.some((value, i) => value !== poster[i])
    }
    assert.ok(changed, effect.name)
  }
})

test('filters combine categories, tags, search and favorites', () => {
  assert.ok(filterEffects('Fire', 'blue fire').some(effect => effect.id === 'blue-fire'))
  const shadowPortalIds = [
    'shadow-portal',
    'ebon-gate',
    'nocturne-gate',
  ]
  const shadowPortals = filterEffects('Portals', 'SHADOW')

  for (const id of shadowPortalIds) {
    assert.ok(shadowPortals.some(effect => effect.id === id), id)
  }

  const portalFavorites = new Set([
    ...shadowPortalIds,
    'dark-slash',
    'rune-collapse',
  ])

  assert.deepEqual(
    filterEffects('Portals', 'SHADOW', portalFavorites)
      .map(effect => effect.id).sort(),
    [...shadowPortalIds].sort(),
  )
  assert.deepEqual(filterEffects('Lightning', 'orb', new Set(['electric-orb'])).map(effect => effect.id), ['electric-orb'])
  assert.equal(filterEffects('Ice', 'meteor').length, 0)
  assert.equal(filterEffects('All Effects', 'fire', new Set()).length, 0)
})

test('the frame clock loops or holds the last frame', () => {
  assert.equal(frameAt(0, FPS, true), 0)
  assert.equal(frameAt(500, FPS, true), 15)
  assert.equal(frameAt(1000, FPS, true), 0)
  assert.equal(frameAt(1000, FPS, false), FPS - 1)
})

test('fixed steps replay identically after a backward seek and debris bounces', async () => {
  const { Particles } = await import('../src/engine/particles.ts')
  const blueFire = effects.find(effect => effect.id === 'blue-fire')
  assert.ok(blueFire && 'program' in blueFire)
  let steps = 0
  const simulated = {
    ...blueFire,
    loop: false,
    program: {
      create(): Simulation {
        const particles = new Particles(0)
        particles.spawn({ kind: 'debris', x: 0, y: -3, vx: 10, vy: 90, life: 0.6, size: 2, bounce: 0.8 })
        return {
          step(dt: number) {
            assert.equal(dt, 1 / 120)
            steps++
            particles.step(dt)
          },
          draw: (p, _phase, layer, palette) => particles.draw(p, layer, palette),
        }
      },
    },
  }
  const renderer = createRasterRenderer(simulated)
  const frame = renderer.render(4).composite()
  assert.equal(steps, 16)
  assert.ok(frame.some((value, i) => value && i % 4 === 3 && Math.floor(i / (128 * 4)) < 100))
  renderer.render(1)
  assert.deepEqual(renderer.render(4).composite(), frame)
  assert.ok(renderer.render(simulated.frames).composite().every(value => value === 0))
})

test('color layers and additive light composite into transparent native pixels', async () => {
  const { Painter, Raster, ink } = await import('../src/engine/painter.ts')
  const raster = new Raster([3, 1])
  const painter = new Painter(raster, [1, 0])
  painter.plot(0, 0, ink('#002080'), 0.5)
  painter.plot(0, 0, ink('#200000'), 0.5)
  painter.add(1, 0, [0, 64, 128], 0.5)
  assert.deepEqual([...raster.composite()], [0, 0, 0, 0, 21, 11, 43, 191, 0, 128, 255, 64])
  assert.deepEqual([...raster.composite(undefined, [0, 0, 0])], [0, 0, 0, 255, 16, 8, 32, 255, 0, 32, 64, 255])
})
