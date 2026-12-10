import type { AuthoredEffect, Category } from '../catalog.ts'
import type { Action, Melee } from '../../engine/combat/timeline.ts'
import { actionOrigin, actionSize, describeScene, prepareScene, stageGeometry, statusPalette } from '../../engine/combat/scene.ts'
import type { SceneWorkspace } from '../../engine/combat/scene.ts'
import type { Presentation } from '../../engine/program.ts'
import { FPS } from '../../engine/pixels.ts'
import { animations } from '../../characters/animations/catalog.ts'
import type { ClipId } from '../../characters/animations/catalog.ts'
import type { Spell } from './types.ts'

function define(action: Action, metadata: Pick<AuthoredEffect,'id'|'name'|'description'|'category'>, tags: readonly Category[], poster: number): AuthoredEffect {
  const defaultSeed = [...metadata.id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0),143) >>> 0
  const scene = describeScene(action)
  let original: ReturnType<typeof prepareScene> | undefined
  const scenes = new WeakMap<Presentation, ReturnType<typeof prepareScene>>()
  const frames = Math.ceil(scene.duration*FPS)
  return {
    ...metadata,tags,frames,poster:Math.round((frames-1)*poster),seed:defaultSeed,span:2,
    origin:actionOrigin,size:actionSize,palette:statusPalette[scene.status],loop:scene.loop,characters:true,combat:action,
    cameraShake: phase=>(original ??= prepareScene(action,undefined,defaultSeed)).shake(phase*scene.duration),
    program: { draw(p, phase, layer, c, seed, view) {
      const changed = view.combat || seed !== defaultSeed
      let active = changed ? scenes.get(view) : (original ??= prepareScene(action,undefined,defaultSeed))
      if (!active) {
        active=prepareScene(action,view.combat,view.combat?.seed ?? seed)
        scenes.set(view,active)
      }
      if (!active.loop && phase >= (frames-1)/frames) return
      active.draw(p,phase*active.duration,layer,c,view.characters ?? false)
    } },
  }
}

export function spellEffect(spell: Spell): AuthoredEffect {
  const tags: Category[] = ['Character Effects']
  if (spell.hits.length) tags.push('Impacts')
  return define({ spell },{id:spell.id,name:spell.name,category:spell.category,description:spell.description},tags,spell.poster ?? (spell.hits[0] ?? spell.release)+.05)
}

export function meleeEffect(melee: Melee): AuthoredEffect {
  return define({ melee },{id:melee.id,name:melee.name,category:'Moves',description:melee.description},['Character Effects','Melee','Impacts'],melee.strikes[0][0]+.045)
}

export function animationEffect(id: ClipId): AuthoredEffect {
  const clip = animations[id]
  return define({ clip:id },{id:`knight-${id.toLowerCase()}`,name:`Knight ${clip.name}`,category:'Moves',description:`${clip.name} on the articulated knight rig.`},['Character Effects'],.37)
}

type Configuration = { effect: AuthoredEffect; scene: ReturnType<typeof prepareScene> | undefined }
const workspaces = new WeakMap<object,{ pool:SceneWorkspace; recent:{ effect:AuthoredEffect; settings:import('../../engine/combat/settings.ts').CombatSettings; configured:Configuration; fps:number }[] }>()

export function configureCombatEffect(effect: AuthoredEffect, settings: import('../../engine/combat/settings.ts').CombatSettings, runtime?: object, fps = Math.max(FPS,settings.poseRate)): Configuration {
  if (!effect.combat) return { effect, scene: undefined }
  let workspace = runtime && workspaces.get(runtime)
  if (runtime && !workspace) { workspace = { pool:{},recent:[] };workspaces.set(runtime,workspace) }
  const cached = workspace?.recent.find(entry => entry.effect===effect && entry.settings===settings && entry.fps===fps)
  if (cached) return cached.configured
  const scene = prepareScene(effect.combat,settings,settings.seed ?? effect.seed,workspace?.pool)
  const frames = Math.ceil(scene.duration*fps)
  const configured: AuthoredEffect = {
    ...effect, ...stageGeometry(settings), frames, fps, palette:settings.element === 'original' ? effect.palette : statusPalette[scene.status], poster: Math.min(frames-1,Math.round(effect.poster/effect.frames*frames)),loop:scene.loop,
    cameraShake: phase=>scene.shake(phase*frames/fps),
    program: { draw(p, phase, layer, c, _seed, view) { scene.draw(p,phase*frames/fps,layer,c,view.characters ?? true,{ blend:view.poseBlend,debug:view.debug }) } },
  }
  const result = { effect:configured,scene }
  if (workspace) {
    workspace.recent.unshift({ effect,settings,configured:result,fps })
    if (workspace.recent.length>5) workspace.recent.pop()
  }
  return result
}
