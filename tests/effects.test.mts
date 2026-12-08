import assert from 'node:assert/strict'
import { test } from 'node:test'
import { effects, elements, filterEffects } from '../src/effects/catalog.ts'
import { frameAt } from '../src/engine/playback.ts'
import { FPS, renderFrame } from '../src/engine/pixels.ts'

type Effect = (typeof effects)[number]

function sample(effect: Effect, frame: number) {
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

test('the catalog registers 41 unique effects across all five native resolutions', () => {
  assert.equal(effects.length, 41)
  assert.equal(new Set(effects.map(effect => effect.id)).size, 41)
  assert.equal(new Set(effects.map(effect => effect.name)).size, 41)
  assert.deepEqual(elements.map(category => filterEffects(category).filter(effect => effect.category === category).length), [9, 5, 5, 4, 4, 3, 4, 3, 2, 2])
  assert.deepEqual([...new Set(effects.map(effect => effect.size.join('x')))].sort(), ['128x128', '192x192', '256x128', '64x64', '96x96'])
})

test('every effect renders deterministic representative frames and a changing silhouette', () => {
  const posters = new Set<string>()
  for (const effect of effects) {
    const poster = sample(effect, effect.poster)
    assert.ok(poster.filter(Boolean).length > 40, effect.name)
    assert.deepEqual(poster, sample(effect, effect.poster), effect.name)
    assert.notDeepEqual(poster, sample(effect, Math.min(effect.frames - 1, effect.poster + 3)), effect.name)
    for (let index = 0; index < effect.frames; index++) sample(effect, index)
    posters.add(poster.join(''))
  }
  assert.equal(posters.size, 41)
})

test('filters combine categories, tags, search and favorites', () => {
  assert.equal(filterEffects('Fire', '').length, 9)
  assert.deepEqual(filterEffects('Portals', 'SHADOW').map(effect => effect.id), ['shadow-portal'])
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
