import type { AuthoredEffect, Effect } from '../effects/catalog.ts'
import { loadEffect, findEntry } from '../effects/library.ts'
import { createRasterRenderer } from '../engine/program.ts'
import type { RasterEffect } from '../engine/program.ts'
import { ink, Painter, Raster } from '../engine/painter.ts'
import { applyAppearance, appearancePosition, identityAppearance } from '../engine/appearance.ts'
import { describeScene, prepareScene, stageGeometry, statusPalette, targetContacts } from '../engine/combat/scene.ts'
import type { TargetPlayback } from '../engine/combat/scene.ts'
import type { TargetHit } from '../characters/targets.ts'
import { sceneLayers, wallTime } from '../engine/combat/timeline.ts'
import type { SceneLayer } from '../engine/combat/timeline.ts'
import { CombatParticles } from '../engine/combat/particles.ts'
import { customizeGear, drawGear } from '../weapons/geometry.ts'
import { arsenal } from '../weapons/catalog.ts'
import { FPS } from '../engine/pixels.ts'
import type { Palette, Point } from '../engine/pixels.ts'
import { endOf,lengthOf,projectFPS,sampleKeys,startOf,usesSource } from './project-model.ts'
import type { Clip, Project, Track } from './project-model.ts'

export async function projectSources(ids: readonly string[], signal: AbortSignal) {
  const effects = new Map<string,Effect>()
  let next = 0
  await Promise.all(Array.from({ length:Math.min(ids.length,3) },async () => {
    while (next<ids.length) {
      signal.throwIfAborted()
      const id = ids[next++]
      const entry = findEntry(id)
      if (!entry) throw new Error('Unknown effect '+id)
      effects.set(id,await loadEffect(entry))
    }
  }))
  signal.throwIfAborted()
  return effects
}

const layerSets: Partial<Record<Track, readonly SceneLayer[]>> = {
  character:['character'],weapon:['weapon','light'],trail:['trail','light'],ground:['ground','light'],target:['target','light'],
  impact:['impact','light'],spell:['back','front','light'],status:['spell','light'],projectile:['projectile','light'],
}
const defaultPalette = statusPalette.arcane

export function buildProject(project: Project, sources: ReadonlyMap<string,Effect>, only?: string, overlays?: import('../engine/combat/settings.ts').Overlay[]): AuthoredEffect {
  const geometry = stageGeometry(project.combat)
  const selected = project.clips.find(clip => clip.id===only)
  const origin: Point = project.kind==='weapon' && !project.combat.stageHeight ? [geometry.origin[0],Math.floor(geometry.size[1]/2)] : geometry.origin
  const clips = (selected ? [{ ...selected,start:0,delay:0 }] : project.clips)
    .filter(clip => clip.enabled && project.tracks.some(track => track.id===clip.track && track.enabled && track.visible))
    .sort((a,b) => project.tracks.findIndex(track => track.id===a.track)-project.tracks.findIndex(track => track.id===b.track))
  const frames = selected?.duration ?? lengthOf(project)
  type Scene = ReturnType<typeof prepareScene>
  type Resource = { scene?: Scene; solo?: Scene; renderer?: ReturnType<typeof createRasterRenderer>; presentation?: import('../engine/program.ts').Presentation; raster?: Raster; particles?: CombatParticles }
  const resident = new Map<string,Resource>()
  const settings = (clip: Clip) => ({ ...project.combat,...clip.combat })
  const sceneFor = (clip: Clip, source: Effect | undefined, solo: boolean) => {
    if (!source || !('program' in source) || !source.combat) return
    const config = settings(clip)
    const layers = layerSets[clip.track] ?? (solo ? sceneLayers.filter(layer => layer!=='character' && layer!=='weapon' && layer!=='target') : config.layers)
    return prepareScene(source.combat,{ ...config,layers },config.seed ?? source.seed)
  }
  function resource(clip: Clip) {
    const found = resident.get(clip.id)
    if (found) { resident.delete(clip.id);resident.set(clip.id,found);return found }
    const source = sources.get(clip.effect)
    const value: Resource = {}
    if (clip.track==='particle') value.particles = new CombatParticles()
    else if (usesSource(clip.track)) {
      value.scene = sceneFor(clip,source,false)
      if (source && !value.scene) {
        value.raster = new Raster(source.size)
        if ('program' in source) { value.presentation = { characters:clip.combat.showActor ?? clip.track==='action',seed:settings(clip).seed }; value.renderer = createRasterRenderer(source,value.presentation,() => value.raster!) }
      }
    }
    resident.set(clip.id,value)
    if (resident.size>12) resident.delete(resident.keys().next().value!)
    return value
  }

  const markers: NonNullable<RasterEffect['markers']>[number][] = []
  const reactionGroups = new Map<string,{ hits:TargetHit[]; totals:number[] }>()
  const reactionKey = (clip: Clip) => {
    const config = settings(clip)
    return clip.distance || clip.keys.some(key => ['x','y','scaleX','scaleY','rotation'].includes(key.property)) ? clip.id :
      [config.targetCharacter ?? config.target,config.facing,config.distance,config.targetY ?? 0].join(':')
  }
  for (const clip of clips) {
    if (clip.track==='marker') markers.push({ type:'marker',time:startOf(clip)/projectFPS,label:clip.name })
    if (!['action','character','target','impact','projectile','spell','status'].includes(clip.track)) continue
    const effect = sources.get(clip.effect)
    const scene = effect && 'program' in effect && effect.combat ? describeScene(effect.combat,settings(clip)) : undefined
    if (!selected && scene && (clip.track==='action' || clip.track==='target')) {
      const key = reactionKey(clip)
      const group = reactionGroups.get(key) ?? { hits:[],totals:[] }
      reactionGroups.set(key,group)
      const contacts = targetContacts(scene,settings(clip))
      for (const hit of contacts) {
        const first=wallTime(hit.time,contacts)/clip.speed
        for (let t=first;t<clip.duration/projectFPS && group.hits.length<10000;t+=scene.duration/clip.speed) {
          group.hits.push({...hit,time:startOf(clip)/projectFPS+t})
          if (!clip.repeat) break
        }
      }
    }
    for (const marker of scene?.markers ?? []) {
      const frame = marker.time/clip.speed*projectFPS
      const period = scene!.duration/clip.speed*projectFPS
      for (let at=frame;at<clip.duration;at+=period) {
        markers.push({ ...marker,time:(startOf(clip)+at)/projectFPS,stop:marker.stop===undefined ? undefined : marker.stop/clip.speed })
        if (!clip.repeat || markers.length>=10000) break
      }
      if (markers.length>=10000) break
    }
    if (markers.length>=10000) break
  }
  for (const group of reactionGroups.values()) {
    group.hits.sort((a,b) => a.time-b.time)
    let total = 0
    group.totals = group.hits.map(hit => total+=hit.damage)
  }
  function reactions(clip: Clip,seconds: number): TargetPlayback | undefined {
    const group = reactionGroups.get(reactionKey(clip))
    if (!group) return
    function before(time: number) {
      let low=0,high=group!.hits.length
      while (low<high) {
        const middle=(low+high)>>>1
        if (group!.hits[middle].time<=time) low=middle+1
        else high=middle
      }
      return low
    }
    const start=before(seconds-5),end=before(seconds+1e-8)
    return { time:seconds,hits:group.hits.slice(start,end),damageBefore:group.totals[start-1] ?? 0 }
  }
  markers.sort((a,b) => a.time-b.time)
  const uniqueMarkers = markers.filter((marker,i) => !i || marker.type==='marker' || marker.time!==markers[i-1].time || marker.type!==markers[i-1].type)
  const visibleTracks = new Set(project.tracks.filter(track => track.visible && track.enabled).map(track => track.id))
  const palette = project.palette ?? defaultPalette
  let lastFrame = -1
  let active: Clip[] = []
  let looks = new Map<string,ReturnType<typeof sampleKeys>>()
  let primary: Clip | undefined
  let dedicatedActor = false, dedicatedWeapon = false, dedicatedTarget = false
  const renderTracks = new Set<Track>(['movement','camera','light','shake','marker'])
  const cachedColors = new Map<string,Palette>()
  function colorAt(base: Palette,color: string | undefined) {
    if (!color) return base
    const key = base.join()+color
    let result = cachedColors.get(key)
    if (!result) {
      const rgb = ink(color)
      result = base.map((value,i) => i===3 ? color : '#'+ink(value).slice(0,3).map((channel,j) =>
        Math.round(channel*.42+rgb[j]*(.19+i*.076)).toString(16).padStart(2,'0')).join('')) as unknown as Palette
      if (cachedColors.size>=64) cachedColors.delete(cachedColors.keys().next().value!)
      cachedColors.set(key,result)
    }
    return result
  }
  function timeFor(clip: Clip,frame: number,duration: number,loop: boolean) {
    const t = (frame-startOf(clip))*clip.speed/projectFPS
    return clip.repeat || loop ? t%duration : Math.min(t,Math.max(0,duration-1e-5))
  }

  function frameState(frame: number) {
    if (frame!==lastFrame) {
      lastFrame=frame
      active=clips.filter(clip => startOf(clip)<=frame && frame<endOf(clip))
      looks=new Map(active.map(clip => [clip.id,sampleKeys(clip.keys,frame-startOf(clip))]))
      primary=active.filter(clip => clip.track==='action').sort((a,b) => startOf(b)-startOf(a)).at(0)
      dedicatedActor=active.some(clip => clip.track==='character')
      dedicatedWeapon=active.some(clip => clip.track==='weapon')
      dedicatedTarget=active.some(clip => clip.track==='target')
    }
    let camera={ ...identityAppearance }
    let movement: Point=[0,0]
    for (const clip of active) {
      const style=looks.get(clip.id)!
      if (clip.track==='camera') camera={ ...camera,...style,light:camera.light }
      if (clip.track==='movement') movement=[movement[0]+style.x+clip.distance*(frame-startOf(clip))/clip.duration,movement[1]+style.y]
      if (clip.track==='light') camera.light*=style.light
      if (clip.track==='shake') {
        const t=(frame-startOf(clip))/clip.duration
        camera.x+=Math.cos(t*42)*style.x*(1-t)
        camera.y+=Math.sin(t*53)*style.y*(1-t)
      }
    }
    return { camera,movement }
  }
  function appearanceFor(clip: Clip,frame: number,movement: Point) {
    const style=looks.get(clip.id)!
    const actor=['action','character','weapon','trail'].includes(clip.track)
    return { ...style,x:style.x+(actor ? movement[0] : 0)+clip.distance*(frame-startOf(clip))/clip.duration,
      y:style.y+(actor ? movement[1] : 0),opacity:style.opacity*(clip.track==='trail' ? style.trail : 1) }
  }
  function transitionFor(clip: Clip,frame: number) {
    const local=frame-startOf(clip)
    if (clip!==primary || clip.transition<=local) return
    const prev=clips.filter(item => item.track==='action' && startOf(item)<startOf(clip)).sort((a,b) => startOf(b)-startOf(a))[0]
    const scene=prev && resource(prev).scene
    if (scene) return { from:scene.poseAt(timeFor(prev,frame,scene.duration,false)),progress:local/clip.transition }
  }
  const hasCombat=clips.some(clip => {
    const source=sources.get(clip.effect)
    return source && 'program' in source && source.combat && ['action','character','weapon','target'].includes(clip.track)
  })
  return { ...geometry,origin,id:`project-${project.id}`,name:project.name,description:'Timeline project',category:'Moves',tags:[],span:2,
    frames,fps:projectFPS,poster:0,loop:project.loop,palette,seed:project.combat.seed ?? 1,markers:uniqueMarkers,
    timelineCombat:hasCombat ? { settings:project.combat,sockets(time) {
      const frame=Math.min(frames-1,Math.floor(time*projectFPS+1e-6))
      const { camera,movement }=frameState(frame)
      const actor=active.find(clip => clip.track==='weapon') ?? active.find(clip => clip.track==='character') ?? primary
      const scene=actor && resource(actor).scene
      if (!actor || !scene || !settings(actor).showActor || project.kind==='weapon') return
      const pins=scene.sockets(timeFor(actor,frame,scene.duration,false),transitionFor(actor,frame))
      const sceneOrigin=stageGeometry(settings(actor)).origin
      const local=appearancePosition(appearanceFor(actor,frame,movement))
      const world=appearancePosition(camera)
      const projectPoint=([x,y,z]: readonly number[]) => {
        const [u,v]=world(...local(x-sceneOrigin[0],y-sceneOrigin[1]))
        return [origin[0]+u,origin[1]+v,z]
      }
      return { weapon:projectPoint(pins.weapon),shield:projectPoint(pins.shield),cape:projectPoint(pins.cape) }
    } } : undefined,
    program:{ draw(p,phase,layer,_,seed,view) {
      const frame = Math.min(frames-1,Math.floor(phase*frames+1e-6))
      const { camera,movement }=frameState(frame)
      const exportLayers=view.sceneLayers && new Set(view.sceneLayers)
      const stage = applyAppearance(p,camera)
      for (const clip of active) {
        if (renderTracks.has(clip.track)) continue
        const source = sources.get(clip.effect)
        const style = looks.get(clip.id)!
        const local = frame-startOf(clip)
        let c = colorAt(project.palette ?? source?.palette ?? defaultPalette,style.color)
        if (clip.combat.element && clip.combat.element!=='original' && !style.color) c = statusPalette[clip.combat.element]
        const draw = applyAppearance(stage,appearanceFor(clip,frame,movement))
        if (project.kind==='weapon' && clip.track==='weapon') {
          if (layer==='front' && (!exportLayers || exportLayers.has('weapon'))) {
            const weapon = project.combat.weapon
            const gear = arsenal[weapon==='auto' || weapon==='none' ? 'longsword' : weapon]
            drawGear(draw,project.combat.gear ? customizeGear(gear,project.combat.gear) : gear,[-10,0],0,1,0,local/projectFPS)
          }
          continue
        }
        const data = resource(clip)
        if (data.particles && (!exportLayers || exportLayers.has(layer) || exportLayers.has('light'))) {
          const life = clip.combat.lifetime ?? 1
          const interval = Math.max(2,Math.round(9/clip.speed))
          data.particles.clear()
          for (let j=Math.max(0,Math.floor((local-30*life)/interval)*interval);j<=local;j++) {
            if (j%interval===0) data.particles.burst(clip.particle,[0,-14],Math.round(11*style.particles),clip.combat.power ?? 1,life,seed+j*563,0,clip.combat as import('../engine/combat/settings.ts').CombatSettings)
            if (j<local) for (let k=0;k<4;k++) data.particles.step(1/120,clip.combat as import('../engine/combat/settings.ts').CombatSettings)
          }
          data.particles.draw(draw,layer,c)
        } else if (data.scene) {
          const solo = clip.track==='action' && clip!==primary
          const scene = solo ? data.solo ??= sceneFor(clip,source,true) : data.scene
          if (!scene) continue
          const t = timeFor(clip,frame,scene.duration,false)
          const blend=transitionFor(clip,frame)
          let mask: ReadonlySet<SceneLayer> | undefined
          if (clip.track==='action') {
            mask = new Set(settings(clip).layers.filter(part => (part!=='character' || visibleTracks.has('character') && !dedicatedActor) &&
              (part!=='weapon' || visibleTracks.has('weapon') && !dedicatedWeapon) && (part!=='target' || visibleTracks.has('target') && !dedicatedTarget) &&
              (part!=='trail' || visibleTracks.has('trail')) && (part!=='ground' || visibleTracks.has('ground')) && (part!=='light' || visibleTracks.has('light'))))
          }
          if (exportLayers) mask=new Set([...(mask ?? layerSets[clip.track] ?? settings(clip).layers)].filter(part => exportLayers.has(part)))
          scene.draw(draw,t,layer,c,!solo && ['action','character','weapon','target','ground'].includes(clip.track),{ blend,debug:only || clip===primary ? overlays : undefined,mask,
            targetPlayback:layer==='front' && (clip.track==='target' || clip===primary) ? reactions(clip,frame/projectFPS) : undefined })
        } else if (source && data.raster && layer==='front' && (!exportLayers || exportLayers.has('front') || exportLayers.has('spell'))) {
          const fps = 'program' in source ? source.fps ?? FPS : FPS
          const t = timeFor(clip,frame,source.frames/fps,false)
          const index = Math.min(source.frames-1,Math.floor(t*fps))
          const pivot = 'program' in source ? source.origin : [Math.floor(source.size[0]/2),Math.floor(source.size[1]/2)]
          if (data.renderer) { data.presentation!.palette = c; data.renderer.render(index) }
          else if ('draw' in source) {
            data.raster.clear()
            source.draw(new Painter(data.raster).context,index/source.frames,c,source.size)
          }
          const [width,height] = source.size
          const { color,light } = data.raster
          for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
            const pos = y*width+x, a = color[pos*4+3]
            const px = x-pivot[0],py = y-pivot[1]
            if (a) draw.plot(px,py,[color[pos*4]/a,color[pos*4+1]/a,color[pos*4+2]/a,a])
            if (light[pos*3] || light[pos*3+1] || light[pos*3+2]) draw.add(px,py,[light[pos*3],light[pos*3+1],light[pos*3+2]],1)
          }
        }
      }
    } },
  }
}
