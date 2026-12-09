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

test('three-dimensional limb lengths survive unreachable and coincident targets', async () => {
  const { solveLimb, sub3 } = await import('../src/engine/combat.ts')
  const { poseAt, handAt } = await import('../src/effects/combat-actor.ts')
  const { solveKnight } = await import('../src/effects/combat-knight-rig.ts')
  const { stance } = await import('../src/effects/move-stage.ts')
  for (const target of [[0, 0, 0], [30, 2, 4], [2, 8, 3]] as const) {
    const { start, joint, end } = solveLimb([0, 0, 0], target, [0, 1, 0], 10, 9)
    assert.ok(Math.abs(Math.hypot(...sub3(joint, start)) - 10) < 1e-8)
    assert.ok(Math.abs(Math.hypot(...sub3(end, joint)) - 9) < 1e-8)
  }
  const plant = { ...stance, root: stance.root + 5, backFoot: [stance.backFoot[0] - 5, -2] as const }
  for (const time of [0, 0.21, 0.5, 0.78, 1]) {
    const pose = poseAt([[0, stance], [1, plant, { step: [4, 0] }]], time)
    const rig = solveKnight(pose)
    assert.equal(pose.root + pose.backFoot[0], stance.root + stance.backFoot[0])
    assert.equal(rig.legs[1].end[1], -2)
    assert.deepEqual(handAt(pose), [rig.root + rig.arms[0].end[0], rig.arms[0].end[1]])
  }
})

test('hitstop and dummy impulses replay independently and start at contact', async () => {
  const { actionTime, impactShake } = await import('../src/engine/combat.ts')
  const { sampleDummy } = await import('../src/effects/training-dummy.ts')
  const arrow = { time: 1, stop: 0.13, power: 0.7, direction: [1, 0.3], at: [52, -25], kind: 'arrow' } as const
  const hammer = { ...arrow, power: 1.4, kind: 'blunt', direction: [1, 1], ground: true } as const
  assert.deepEqual(sampleDummy(0.99, [hammer]), sampleDummy(0.99, []))
  assert.equal(actionTime(1.09, [hammer]), 1)
  assert.ok(Math.abs(actionTime(1.2, [hammer]) - 1.07) < 1e-8)
  assert.deepEqual(impactShake(0.98, [hammer]), [0, 0])
  assert.notDeepEqual(impactShake(1.04, [hammer]), [0, 0])
  assert.ok(sampleDummy(1, [hammer]).flash > 0)
  assert.ok(sampleDummy(1.1, [hammer]).slide > sampleDummy(1.1, [arrow]).slide)
  assert.ok(sampleDummy(1.1, [{ ...hammer, direction: [-1, 1] }]).slide < 0)
  assert.deepEqual(sampleDummy(3, [hammer]), sampleDummy(3, []))
})

test('combat presentation preserves the same timeline and transparent VFX frames', async () => {
  const { canonicalEffectId } = await import('../src/effects/catalog.ts')
  const { spriteSheetLayout } = await import('../src/engine/sprite-export.ts')
  assert.equal(canonicalEffectId('thunder-execution-combat'), 'thunder-execution-vfx')
  assert.equal(canonicalEffectId('toString'), 'toString')
  const moves = filterEffects('Moves').filter(move => !('program' in move && move.combat))
  assert.deepEqual(moves.map(move => move.id), ['bastion-charge', 'frost-javelin', 'ironwind-volley', 'vaultbreaker'])
  for (const effect of effects) {
    if (!('program' in effect) || !effect.characters) continue
    const clean = createRasterRenderer(effect, { characters: false })
    const performed = createRasterRenderer(effect, { characters: true })
    const frame = clean.render(effect.poster).composite()
    const acted = performed.render(effect.poster).composite()
    assert.notDeepEqual(acted, frame, effect.id)
    assert.deepEqual(frame, createRasterRenderer(effect).render(effect.poster).composite(), effect.id)
    performed.render(0)
    assert.deepEqual(acted, performed.render(effect.poster).composite(), effect.id)
    if (!effect.loop) {
      assert.ok(clean.render(effect.frames - 1).composite().every(value => value === 0), effect.id)
      assert.ok(performed.render(effect.frames - 1).composite().every(value => value === 0), effect.id)
    }
  }
  assert.deepEqual(spriteSheetLayout(117, 256, 160), { columns: 10, width: 2560, height: 1920 })
})

test('weapon silhouettes rasterize as distinct integer shapes around the grip', async () => {
  const { Painter, Raster } = await import('../src/engine/painter.ts')
  const { drawWeapon, weapons } = await import('../src/effects/combat-weapons.ts')
  const { createHash } = await import('node:crypto')
  const raster = new Raster([128, 128]), painter = new Painter(raster, [52, 60])
  const silhouettes = new Set<string>()
  for (const name of Object.keys(weapons) as (keyof typeof weapons)[]) {
    raster.clear()
    drawWeapon(painter, name, [0, 0], 0.32, 1)
    assert.equal(raster.invalid + raster.outside, 0, name)
    const alpha = raster.composite().filter((_, i) => i % 4 === 3)
    assert.ok(alpha.some(Boolean), name)
    silhouettes.add(createHash('sha256').update(alpha).digest('hex'))
  }
  assert.equal(silhouettes.size, Object.keys(weapons).length)
})

test('combat export maps hit-stop onto atlas frames and replays after seeking', async () => {
  const { createAtlas, standardExport } = await import('../src/engine/export/atlas.ts')
  const { standardCombat } = await import('../src/engine/combat/settings.ts')
  const combo = effects.find(effect=>effect.id==='dual-dagger-flurry')
  assert.ok(combo && 'program' in combo)
  const atlas = createAtlas(combo,{combat:{...standardCombat,seed:123,knight:'frost',target:'armor',facing:'left'}},
    {...standardExport,count:24,fps:24,columns:6,padding:2})
  const meta = atlas.metadata.meta.pixelforge
  assert.equal(atlas.count,24)
  assert.equal(meta.characterVariant,'frost')
  assert.equal(meta.seed,123)
  assert.equal(meta.impactFrameIndices.length,3)
  assert.ok(meta.hitStopTimings.every(hit=>hit.duration && hit.duration>0))
  assert.equal(meta.weaponSockets?.length,24)
  assert.deepEqual(atlas.metadata.frames[6].frame,{x:2,y:150,w:256,h:144})
  const at = meta.impactFrameIndices[1]
  const bytes = atlas.render(at).slice()
  assert.ok(bytes.some(Boolean))
  atlas.render(0)
  assert.deepEqual(atlas.render(at),bytes)
})

test('shared visibility starts a late subscriber and pauses the scheduler without elapsed catch-up', async () => {
  const { watchViewport } = await import('../src/engine/visibility.ts')
  const { animateWhileVisible, PlaybackPriority } = await import('../src/engine/playback.ts')
  const old = {
    observer: globalThis.IntersectionObserver, document: globalThis.document,
    request: globalThis.requestAnimationFrame, cancel: globalThis.cancelAnimationFrame,
  }
  const element = {} as HTMLElement
  const observers: IntersectionObserverCallback[] = []
  const page = Object.assign(new EventTarget(),{hidden:false})
  const pending = new Map<number,FrameRequestCallback>()
  let sequence = 0
  globalThis.IntersectionObserver = class {
    constructor(callback: IntersectionObserverCallback) { observers.push(callback) }
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver
  Object.defineProperty(globalThis,'document',{configurable:true,value:page})
  globalThis.requestAnimationFrame=callback=>{pending.set(++sequence,callback);return sequence}
  globalThis.cancelAnimationFrame=id=>{pending.delete(id)}
  const emit=(visible:boolean)=>observers[0]([{target:element,isIntersecting:visible,intersectionRatio:visible?1:0}] as IntersectionObserverEntry[],null!)
  const frame=(time:number)=>{
    const callback=pending.values().next().value
    pending.clear()
    callback?.(time)
  }
  try {
    let visible=false
    const release=watchViewport(element,next=>{visible=next})
    emit(true)
    assert.equal(visible,true)
    const deltas: number[]=[]
    const job=animateWhileVisible(element,delta=>deltas.push(delta),{fps:15,priority:PlaybackPriority.Gallery})
    await Promise.resolve()
    assert.equal(observers.length,1)
    assert.equal(pending.size,1)
    frame(100)
    frame(170)
    assert.deepEqual(deltas,[0,70])
    emit(false)
    assert.equal(pending.size,0)
    emit(true)
    frame(54000)
    assert.equal(deltas.at(-1),0)
    page.hidden=true;page.dispatchEvent(new Event('visibilitychange'))
    assert.equal(pending.size,0)
    page.hidden=false;page.dispatchEvent(new Event('visibilitychange'))
    frame(99000)
    assert.equal(deltas.at(-1),0)
    job.stop();release()
    assert.equal(pending.size,0)
  } finally {
    globalThis.IntersectionObserver=old.observer
    Object.defineProperty(globalThis,'document',{configurable:true,value:old.document})
    globalThis.requestAnimationFrame=old.request
    globalThis.cancelAnimationFrame=old.cancel
  }
})

test('cross-fades retain a solved grip and shortest-arc rotation between manual poses', async () => {
  const { preparePose, blendStaged } = await import('../src/engine/combat/choreography.ts')
  const { handAt } = await import('../src/effects/combat-actor.ts')
  const take=preparePose({clip:'rolling'},undefined,[45,-25])
  const next=preparePose({clip:'staff'},undefined,[45,-25])
  const from=take(.97,1.3,24,true), to=next(0,1.3,24,true)
  const half=blendStaged(from,to,.5)
  assert.equal(blendStaged(from,to,0),from)
  assert.equal(blendStaged(from,to,1),to)
  assert.deepEqual(half.main,handAt(half.body))
  assert.ok(Math.abs((half.body.roll??0)-(from.body.roll??0))<.1)
})

test('timeline projects validate, interpolate, replay, and paginate long exports', async () => {
  const { buildProject } = await import('../src/editor/project-render.ts')
  const { newProject,newClip,sampleKeys } = await import('../src/editor/project-model.ts')
  const { validateProject } = await import('../src/editor/project-storage.ts')
  const { createAtlas,standardExport } = await import('../src/engine/export/atlas.ts')
  const source = effects.find(effect=>effect.id==='horizontal-slash')!
  const project = newProject(source.id,'combo')
  const action = project.clips[0]
  action.keys = [{id:'first',frame:0,property:'x',value:0,curve:'linear'},{id:'second',frame:20,property:'x',value:16,curve:'linear'}]
  assert.equal(sampleKeys(action.keys,10).x,8)
  const marker = newClip('marker',source.id,12)
  project.clips.push(marker)
  assert.equal(validateProject(JSON.parse(JSON.stringify(project))).id,project.id)
  assert.throws(() => validateProject({...project,clips:[{...action,combat:{knight:'__proto__'}}]}))
  const scene = buildProject(project,new Map([[source.id,source]]))
  assert.ok(scene.markers?.some(event=>event.type==='marker' && event.time===.4))
  const live = createRasterRenderer(scene)
  const before = live.render(24).composite()
  assert.ok(before.some(Boolean))
  live.render(0)
  assert.deepEqual(live.render(24).composite(),before)
  const atlas = createAtlas(scene,{}, {...standardExport,count:360,scale:3,columns:12})
  assert.ok(atlas.pages.length>1)
  assert.equal(atlas.pages.at(-1)?.end,360)
  assert.deepEqual(atlas.metadata.frames[atlas.pages[1].start].frame,{x:0,y:0,w:768,h:432})
})
