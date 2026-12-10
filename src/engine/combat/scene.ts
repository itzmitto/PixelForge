import { animations } from '../../characters/animations/catalog.ts'
import type { Pose } from '../../effects/combat-actor.ts'
import type { CharacterArmor } from '../../characters/armor.ts'
import { getArmor } from '../../characters/armor.ts'
import { knights } from '../../characters/knights.ts'
import { drawTarget, drawTargetReadout, targets } from '../../characters/targets.ts'
import type { TargetHit, Status } from '../../characters/targets.ts'
import { poseAt, poly, stroke } from '../../effects/combat-actor.ts'
import { renderKnight, solveKnight } from '../../effects/combat-knight-rig.ts'
import { ready } from '../../characters/animations/poses.ts'
import { drawTargetShadow, sampleDummy } from '../../effects/training-dummy.ts'
import { arrow, projectileCues } from '../../effects/repertoire/projectiles.ts'
import { corona, shockwave, sigil } from '../../effects/repertoire/fields.ts'
import type { Anchor, Spell } from '../../effects/repertoire/types.ts'
import { arsenal, shield } from '../../weapons/catalog.ts'
import { customizeGear, drawGear } from '../../weapons/geometry.ts'
import type { Gear } from '../../weapons/geometry.ts'
import { impactShake, pointMix } from '../combat.ts'
import { ink } from '../painter.ts'
import { applyAppearance, appearancePosition, identityAppearance } from '../appearance.ts'
import { diagnosticTime, recordSimulation } from '../diagnostics.ts'
import type { Painter } from '../painter.ts'
import type { Palette, Point } from '../pixels.ts'
import { SIM_HZ } from '../program.ts'
import type { Layer } from '../program.ts'
import { clamp } from '../shapes.ts'
import { blendStaged, preparePose, weaponMotion } from './choreography.ts'
import type { PoseBlend, StagedPose } from './choreography.ts'
import { CombatParticles } from './particles.ts'
import type { ParticleKind } from './particles.ts'
import { standardCombat, targetTuning } from './settings.ts'
import type { CombatSettings, Overlay } from './settings.ts'
import { timeline, timeProjectiles, wallTime } from './timeline.ts'
import type { Action, Marker, SceneLayer } from './timeline.ts'
import { transformPainter } from './transform.ts'

import { statusPalette } from './palettes.ts'
export { statusPalette } from './palettes.ts'

export const actionSize = [256,144] as const
export const actionOrigin = [128,110] as const


const impactKind: Record<Status, TargetHit['kind']> = {
  physical: 'blade',fire:'fire',ice:'frost',lightning:'shock',water:'arrow',earth:'earth',
  wind:'wind',arcane:'arcane',shadow:'shadow',holy:'holy',poison:'poison',nature:'blade',
}
const statusParticles: Record<Status, ParticleKind> = {
  physical:'spark',fire:'ember',ice:'ice',lightning:'arc',water:'droplet',earth:'debris',wind:'trail',
  arcane:'rune',shadow:'ash',holy:'magic',poison:'cloud',nature:'leaf',
}

function contactMaterial(armor: CharacterArmor): ParticleKind {
  if (armor.material==='bone' || armor.material==='stone') return 'debris'
  if (armor.material==='magic') return 'magic'
  if (armor.material==='crystal') return 'crystal'
  if (armor.material==='leather') return 'splinter'
  return armor.chestStyle==='vestment' ? 'ash' : 'spark'
}

function armorPalette(armor: CharacterArmor): Palette {
  return [...armor.metal,armor.visorLight ? armor.visor : armor.trimRamp[4]]
}

function renderCharacterTarget(p: Painter, armor: CharacterArmor, definition: { height:number }, x: number, time: number,
  wall: number, hits: readonly TargetHit[], opacity: number, settings: CombatSettings, reversed: boolean, prior = 0) {
  const horizontal = reversed ? 1 : -1
  const tuning = settings.targetTuning
  const spring = sampleDummy(time,hits)
  let hit: TargetHit | undefined
  for (let i=hits.length-1;i>=0;i--) if (hits[i].time<=time+1e-8) { hit=hits[i];break }
  const age = hit ? Math.max(0,time-hit.time) : Infinity
  const force = hit?.power ?? 0
  const response = force>1.75 ? animations.knockdown : force>1.12 ? animations.knockback : force>.72 ? animations.staggering : animations.damage
  const phase = age*(hit?.recovery ?? 1)
  const contact = response.events.find(event => event.type==='hit')?.time ?? 0
  const activeUntil = response.duration-contact
  const backUp = force>1.75 && phase>=activeUntil
  const pose = backUp ? poseAt(animations.getup.keys,Math.min(animations.getup.duration,phase-activeUntil)) : poseAt(response.keys,phase+contact)
  const intensity = Math.min(1,force*1.3)*(1-clamp((phase-activeUntil+(backUp ? -animations.getup.duration : .18))/.18))
  const base = tuning?.stance==='blocking' ? poseAt(animations.blocking.keys,.29) : poseAt(animations.combatIdle.keys,wall%animations.combatIdle.duration)
  const blend = poseAt([[0,base],[1,pose,{cadence:0,curve:'linear'}]],intensity)
  const recoil = horizontal*spring.lean
  const away = (hit?.direction[0] ?? 1)*-horizontal
  const forefoot = away<0 ? blend.backFoot : blend.frontFoot
  const backfoot = away<0 ? blend.frontFoot : blend.backFoot
  const world = x+spring.slide + away*blend.root*horizontal*.55
  const targetPainter=transformPainter(p,[world,settings.targetY ?? 0],!reversed)
  const body: Pose={ ...blend,root:0,build:armor.body,chest:[blend.chest[0]*away+recoil*8,blend.chest[1]+spring.squash*2.7],
    hand:[blend.hand[0],blend.hand[1]+spring.loose*2],rear:[blend.rear[0],blend.rear[1]-spring.loose*2],
    frontFoot:forefoot,backFoot:backfoot,look:(blend.look ?? 0)*away+recoil*.35,roll:(blend.roll ?? 0)*away,
    turn:(blend.turn ?? 0)+spring.twist*.24,cloth:[recoil*7+horizontal*(settings.wind ?? 0)*.036,spring.squash*1.6] }
  const off = solveKnight(body).sockets.shield
  renderKnight(targetPainter,body,wall,opacity,undefined,tuning?.stance==='blocking' ?
    dest => drawGear(dest,shield,[off[0],off[1]],-.1,opacity) : undefined,armor)
  const readout=transformPainter(p,[0,settings.targetY ?? 0])
  drawTargetReadout(readout,x,world,definition.height,time,hits,hit,age,opacity,settings.health,settings.damage,tuning,prior)
}

function chooseGear(action: Action, settings: CombatSettings): Gear | undefined {
  let selected = settings.weapon
  if (selected === 'auto') {
    if ('spell' in action) selected = action.spell.weapon
    else if ('melee' in action) selected = action.melee.gear
    else {
      switch (action.clip) {
        case 'heavy': selected = 'greatsword'; break
        case 'thrust': selected = 'spear'; break
        case 'dual': selected = 'twins'; break
        case 'bow': selected = 'longbow'; break
        case 'staff': selected = arsenal[knights[settings.knight][3]].grip==='cast' ? knights[settings.knight][3] : 'firestaff'; break
        case 'onehand': case 'twohand': selected = 'none'; break
        default: selected = knights[settings.knight][3]
      }
    }
  }
  if (selected==='none') return
  const gear = arsenal[selected]
  return settings.gear ? customizeGear(gear,settings.gear) : gear
}

function paintTrail(p: Painter, palette: Palette, sample: (u: number) => StagedPose, strikes: ReturnType<typeof weaponMotion>, u: number, opacity: number, gear: Gear) {
  for (const [hit,wind,,,,,hand] of strikes) {
    const life = gear.tuning?.trailLife ?? 1
    if (life===0 || gear.tuning?.trailWidth===0) continue
    const start = hit-wind*.32, end = hit+.068
    if (u < start || u > end+.093*life) continue
    const decay = clamp(1-(u-end)/(.093*life))
    const age = Math.max(start,u-.102*life)
    let pair = sample(age)
    for (let i=1;i<=9;i++){
      const q=sample(age+(Math.min(end,u)-age)*i/9)
      const off=hand === 1
      const oldTip=off ? pair.offTip : pair.tip
      const tip=off ? q.offTip : q.tip
      const oldGrip=off ? pair.off : pair.main
      const grip=off ? q.off : q.main
      const span = Math.min(.95,(gear.tuning?.trailWidth ?? 1)*(.18+.036*i)*(.84+gear.weight*.17))
      const a=pointMix(oldGrip,oldTip,1-span), b=pointMix(grip,tip,1-span)
      poly(p,[a,oldTip,tip,b],gear.tuning?.trailColor ?? palette[i>5?3:2],opacity*decay*(.24+i*.047))
      stroke(p,oldTip,tip,i>6?.9:.6,gear.tuning?.trailColor ?? palette[i>6?5:3],opacity*decay*(.28+i*.069))
      pair=q
    }
  }
}

function spellCues(p: Painter, spell: Spell, source: Point, caster: Point, destination: Point, u: number, layer: Layer,
  palette: Palette, seed: number, settings: CombatSettings, opacity: number, enabled: ReadonlySet<SceneLayer>) {
  for (const [i,[render,begin,end,anchor,size,count]] of spell.cues.entries()) {
    if (u <= begin || u >= end) continue
    const projectile = projectileCues.has(render) && (anchor==='path' || anchor==='sky')
    const purpose = projectile ? 'projectile' : anchor==='ground' ? 'ground' : anchor==='target' && spell.hits.some(hit => Math.abs(hit-begin)<.075) ? 'impact' : 'spell'
    if (!enabled.has(layer) && !enabled.has(purpose)) continue
    const t=(u-begin)/(end-begin)
    const points: Record<Anchor,Point> = { caster, target: destination, source, self: [caster[0],0],
      ground: [destination[0],0], sky: [destination[0],-78], path: pointMix(source,destination,t) }
    const travels = anchor === 'path' || anchor === 'sky'
    const from = travels ? points[anchor === 'sky' ? 'sky' : 'source'] : points[anchor]
    const to = travels ? destination : points[anchor]
    render({ p,c:palette,t,s:size*settings.scale,n:Math.max(1,Math.round((count ?? 7)*(settings.cueCount ?? 1))),seed:seed+i*317,layer,
      f:opacity*Math.min(1,t*8,(1-t)*5), from,to,at:points[anchor] })
  }
}

export function stageGeometry(settings: CombatSettings) {
  const size: readonly [number,number] = [settings.stageWidth ?? actionSize[0],settings.stageHeight ?? actionSize[1]]
  const origin: Point = [Math.floor(size[0]/2),Math.floor(size[1]*actionOrigin[1]/actionSize[1])+(settings.groundY ?? 0)]
  return { size,origin }
}

export function describeScene(input: Action, settings: CombatSettings = standardCombat) {
  const action: Action = settings.animation!=='action' ? {clip:settings.animation} : 'spell' in input ? {spell:timeProjectiles(input.spell,settings.projectileSpeed ?? 1)} : input
  const spell = 'spell' in action ? action.spell : undefined
  const melee = 'melee' in action ? action.melee : undefined
  const clip = 'clip' in action ? animations[action.clip] : undefined
  const gear = chooseGear(action, settings)
  const motionGear = gear ?? (melee ? arsenal[melee.gear] : undefined)
  const targetArmor=settings.targetCharacter ? getArmor(settings.targetCharacter) : undefined
  const target = targetArmor ? { name:targetArmor.name,mass:targetArmor.body.mass,guard:targetArmor.body.thickness*.22,
    height:Math.round(-solveKnight({...ready,build:targetArmor.body}).head[1]+6),material:contactMaterial(targetArmor) } : targets[settings.target]
  const at: Point = [settings.distance, -target.height*.61+(settings.targetY ?? 0)]
  const history = !('clip' in action) ? timeline(action,motionGear,at,settings.hitStop,settings.attackRate) : undefined
  const armor = getArmor(settings.knight,settings.armor)
  const { mass } = armor.body
  const pace = armor.garment==='robe' && 'clip' in action && ['staff','onehand','twohand'].includes(action.clip) ? 1.16 : 1+(mass-1)*.28
  const duration = history?.duration ?? clip!.duration * pace / settings.attackRate
  const span = history?.span ?? duration
  const markers: readonly Marker[] = history?.markers ?? clip!.events.map(event => ({
    type: event.type === 'hit' ? 'contact' : event.type, time: event.time*pace/settings.attackRate,
  }))
  const progress = history?.progress ?? ((t:number)=>t/duration)
  const status = settings.element === 'original' ? spell?.status ?? gear?.element ?? 'physical' : settings.element
  return { action,armor,spell,melee,clip,gear,motionGear,target,targetArmor,at,history,duration,span,markers,progress,status,loop:clip?.loop ?? false }
}

export function targetContacts(description: ReturnType<typeof describeScene>,settings: CombatSettings): TargetHit[] {
  const { history,status,gear,target,spell } = description
  const tuning = { ...targetTuning,...settings.targetTuning }
  if (spell?.harmless) return []
  return (history?.hits ?? []).map(hit => {
    const momentum=hit.power*(settings.power ?? 1)*(hit.velocity ? .78+Math.min(.64,hit.velocity/540) : 1)
    const guard = Math.min(.95,target.guard*tuning.armor+(tuning.stance==='blocking' ? .36 : 0))
    const block=guard>0 && momentum<1.24+guard
    const resistance = (1-tuning.resistance)*(status==='physical' ? 1 : 1-tuning.elemental)
    return { ...hit, status, power: momentum * resistance * settings.knockback * (block ? 1-guard*.68 : 1)/(target.mass*tuning.mass),
      damage: Math.max(0,Math.round(momentum*29*resistance*(block ? 1-guard : 1)/tuning.armor)),
      recovery:tuning.recovery, stiffness:tuning.stiffness, damping:tuning.damping,
      kind: status === 'physical' && gear?.grip === 'heavy' ? 'blunt' : status === 'physical' && gear?.grip === 'bow' ? 'arrow' : impactKind[status],
    }
  })
}

export interface TargetPlayback { time:number; hits:readonly TargetHit[]; damageBefore:number }
interface SceneDraw {
  blend?: PoseBlend
  debug?: readonly Overlay[]
  mask?: ReadonlySet<SceneLayer>
  targetPlayback?: TargetPlayback
}

type ParticleBuffers = [CombatParticles,CombatParticles,CombatParticles,CombatParticles]
export interface SceneWorkspace { owner?: object; fields?: ParticleBuffers }

export function prepareScene(input: Action, settings: CombatSettings = standardCombat, seed = 1, workspace?: SceneWorkspace) {
  const description = describeScene(input,settings)
  const { action,armor,spell,melee,clip,gear,motionGear,target,targetArmor,at,history,duration,span,markers,progress,status,loop } = description
  const { origin,size } = stageGeometry(settings)
  const tuning = { ...targetTuning,...settings.targetTuning }
  const hits = targetContacts(description,settings)
  const pose = preparePose(action, motionGear,at,settings.actorX ?? 0,settings.actorY ?? 0,armor,settings.view,settings.wind)
  const trail = gear && gear.grip!=='bow' && gear.grip!=='cast' && gear.grip!=='shield' ? weaponMotion(gear,action,at) : []
  const sampled = (u: number) => pose(u,span,settings.poseRate,true)
  const sampleCue = spell ? sampled(spell.release) : undefined
  const source = sampleCue ? (gear?.grip === 'cast' || gear?.grip === 'bow' ? sampleCue.tip : sampleCue.main) : undefined
  let fields: ParticleBuffers | undefined
  const owner = {}
  const impactTimes = hits.map(hit=>wallTime(hit.time,hits))
  const poseNow = (t: number) => {
    const u = progress(t)
    const contact = history?.hits.some(hit=>Math.abs(u*span-hit.time)<1e-8)
    return pose(u,span,settings.poseRate,settings.smooth || !!contact)
  }
  const steps = markers.filter(marker => marker.type === 'footstep')
  const reaction = 'clip' in action && ['damage','staggering','knockback','knockdown','death','blocking','parrying'].includes(action.clip)
  const severity = !reaction ? 0 : action.clip==='damage' || action.clip==='parrying' ? .61 : action.clip==='blocking' ? .83 : 1.38
  const characterHits = reaction ? markers.filter(m => m.type==='contact').map(marker => {
    const body=poseNow(marker.time).body
    const rig=solveKnight(body)
    const guard=action.clip==='blocking' || action.clip==='parrying'
    const contact=guard ? rig.arms[1].end : rig.chest
    return { ...marker,at:[rig.root+contact[0]+(guard ? 1 : 3.8)*armor.body.thickness,contact[1]+(guard ? 0 : 2.8)] as Point }
  }) : []
  const characterMarkers=characterHits.length ? markers.map(marker => characterHits.find(hit => hit.time===marker.time && marker.type==='contact') ?? marker) : markers
  const characterMaterial=contactMaterial(armor)
  const characterPalette=armorPalette(armor)
  const targetPalette=targetArmor ? armorPalette(targetArmor) : undefined
  let tick=0,nextHit=0,nextStep=0,nextCharacterHit=0
  let cachedTime = -1
  let current: StagedPose | undefined
  let shown: StagedPose | undefined
  const configuredLayers = new Set(settings.layers)
  const burstKind = settings.element === 'original' ? spell?.particle ?? statusParticles[status] : statusParticles[status]

  function advance(t: number, [particles,material,dust,actorParticles]: NonNullable<typeof fields>) {
    const ticks=Math.floor(t*SIM_HZ+1e-8)
    if(ticks<tick){
      tick=nextHit=nextStep=nextCharacterHit=0
      particles.clear();material.clear();dust.clear();actorParticles.clear()
    }
    while(tick<ticks){
      tick++
      const time=tick/SIM_HZ
      while(nextHit<hits.length && impactTimes[nextHit]<=time+1e-8) {
        const hit=hits[nextHit]
        if (!spell?.harmless) {
          const value=history!.hits[nextHit].power*(settings.power ?? 1)
          particles.burst(burstKind,hit.at,Math.round((8+value*10)*settings.intensity),value,settings.lifetime,seed+nextHit*563,0.82,settings)
          if (spell && status==='fire') particles.burst('smoke',hit.at,Math.round(5*settings.intensity),value,settings.lifetime,seed+nextHit*91+48,0,settings)
          if (!spell) particles.burst('spark',hit.at,Math.round(12*settings.intensity),value,settings.lifetime,seed+7103+nextHit,0,settings)
          material.burst(target.material,hit.at,Math.round((5+value*6)*settings.intensity),
            value,settings.lifetime,seed+nextHit*91+318,hit.direction[0]*.57,settings)
          if (targetArmor && target.material==='spark' && targetArmor.damage>.35 && value>1.1) {
            material.burst('debris',hit.at,Math.round(4*settings.intensity),value,.55,seed+nextHit*563+271,hit.direction[0]*.5,settings)
          }
          if (!targetArmor && settings.target==='wood')material.burst('dust',hit.at,Math.round(6*settings.intensity),value,settings.lifetime*.72,seed+nextHit*71+611,0,settings)
          if (!targetArmor && settings.target==='golem')material.burst('dust',hit.at,Math.round(8*settings.intensity),value,settings.lifetime,seed+nextHit*71+822,0,settings)
        }
        nextHit++
      }
      while(nextCharacterHit<characterHits.length && characterHits[nextCharacterHit].time<=time+1e-8) {
        const contact=characterHits[nextCharacterHit++]
        actorParticles.burst(characterMaterial,contact.at,Math.round((4+severity*4)*settings.intensity),severity,
          settings.lifetime*.55,seed+nextCharacterHit*1019,-.45,settings)
        if (characterMaterial==='spark' && severity>1 && armor.damage>.31) actorParticles.burst('debris',contact.at,
          Math.round(3*settings.intensity),severity,.54,seed+nextCharacterHit*113,-.38,settings)
      }
      while(nextStep<steps.length && steps[nextStep].time<=time){
        const q=sampled(progress(steps[nextStep].time))
        dust.burst('dust',[q.body.root+5,-1],Math.round(9*settings.intensity),.71,settings.lifetime,seed+318+nextStep,0,settings)
        nextStep++
      }
      particles.step(1/SIM_HZ,settings)
      material.step(1/SIM_HZ,settings)
      dust.step(1/SIM_HZ,settings)
      actorParticles.step(1/SIM_HZ,settings)
    }
  }

  return {
    duration, markers:characterMarkers, status, armor, weapon:gear?.name, animation:'clip' in action ? action.clip : undefined, loop, span,
    poseAt: poseNow,
    sockets(time: number, blend?: PoseBlend) {
      const sample=poseNow(time)
      const q=blend ? blendStaged(blend.from,sample,blend.progress) : sample
      const rig=solveKnight(q.body)
      const camera=appearancePosition({...identityAppearance,x:settings.cameraX ?? 0,y:settings.cameraY ?? 0,
        scaleX:settings.cameraZoom ?? 1,scaleY:settings.cameraZoom ?? 1})
      const project=([x,y,z]: readonly [number,number,number]) => {
        const [u,v]=camera((x+rig.root)*(settings.facing==='left'?-1:1),y)
        return [origin[0]+u,origin[1]+v,Math.round(z)] as const
      }
      return { weapon:project(rig.sockets.weapon), shield:project(rig.sockets.shield), cape:project(rig.sockets.cape) }
    },
    currentPose: () => shown,
    shake: (time: number): Point => impactShake(time,history?.hits ?? []).map(value => value*(settings.shake ?? 1)) as unknown as Point,
    draw(painter: Painter, time: number, layer: Layer, palette: Palette, actors: boolean, options: SceneDraw = {}) {
      const { blend,debug,targetPlayback } = options
      const enabled = options.mask ?? configuredLayers
      const t=Math.min(duration,Math.max(0,time))
      if(!clip && t>=duration-1e-6)return
      const u=progress(t)
      const camera = settings.cameraX || settings.cameraY || settings.cameraZoom!==undefined && settings.cameraZoom!==1
        ? applyAppearance(painter,{ ...identityAppearance,x:settings.cameraX ?? 0,y:settings.cameraY ?? 0,scaleX:settings.cameraZoom ?? 1,scaleY:settings.cameraZoom ?? 1 }) : painter
      const p=transformPainter(camera,[0,0],settings.facing==='left',enabled.has('light') ? settings.lighting : 0,true)
      const c=palette
      const opacity=clip ? 1 : Math.min(1,(1-t/duration)*18)
      const actorOpacity = opacity * (spell?.style === 'blink' ? clamp(Math.abs(u-spell.release-.018)/.079) : 1)
      const body=actors && settings.showActor
      const subject=actors && settings.showTarget && !clip
      if (workspace && workspace.owner!==owner) {
        workspace.owner = owner
        fields = workspace.fields ??= [new CombatParticles(),new CombatParticles(),new CombatParticles(),new CombatParticles()]
        for (const pool of fields) pool.clear()
        tick=nextHit=nextStep=nextCharacterHit=0
        cachedTime=-1
      }
      fields ??= [new CombatParticles(),new CombatParticles(),new CombatParticles(),new CombatParticles()]
      const [particles,material,dust,actorParticles] = fields
      if(cachedTime!==t){
        const started = diagnosticTime()
        advance(t,fields)
        if (started!==undefined) recordSimulation(started,particles.size+material.size+dust.size+actorParticles.size)
        current=poseNow(t)
        cachedTime=t
      }
      const q=shown=blend ? blendStaged(blend.from,current!,blend.progress) : current!
      const trails=enabled.has(layer)
      if(layer==='back'){
        if(actors && settings.ground && enabled.has('ground')){
          if(body)drawTargetShadow(p,q.body.root,actorOpacity*.88)
          if(subject)drawTargetShadow(transformPainter(p,[0,settings.targetY ?? 0]),at[0],opacity)
          dust.draw(p,layer,statusPalette.earth)
          if(subject && enabled.has('target')) material.draw(p,layer,targetPalette ?? statusPalette.earth)
        }
        if(spell)spellCues(p,spell,source!,[q.body.root,-25],at,u,layer,c,seed,settings,opacity,enabled)
      } else {
        if(subject && enabled.has('target')) {
          const flipTarget = settings.targetTuning?.facing==='right'
          const body = settings.targetY || flipTarget ? transformPainter(p,[flipTarget ? 2*at[0] : 0,settings.targetY ?? 0],flipTarget) : p
          const contacts = targetPlayback?.hits ?? hits
          if (targetArmor) renderCharacterTarget(p,targetArmor,target,at[0],targetPlayback?.time ?? u*span,t,
            contacts,opacity,settings,flipTarget,targetPlayback?.damageBefore)
          else drawTarget(body,settings.target,at[0],targetPlayback?.time ?? u*span,t,
            flipTarget ? contacts.map(hit => ({...hit,direction:[-hit.direction[0],hit.direction[1]]})) : contacts,
            opacity,settings.health,settings.damage,tuning,targetPlayback?.damageBefore)
          material.draw(p,'front',targetPalette ?? (settings.target==='construct' ? statusPalette.arcane : settings.target==='armor' ? statusPalette.physical : statusPalette.earth))
        }
        if(body && (enabled.has('character') || enabled.has('weapon'))) {
          const showGear = enabled.has('weapon')
          const main = showGear && gear ? (dest:Painter) => drawGear(dest,gear,q.main,q.angle,actorOpacity,q.draw,t,q.projection,gear.grip==='bow' && q.draw>.02 ? q.off : undefined) : undefined
          const off = showGear && (settings.shield ?? q.shield) ? (dest:Painter) => drawGear(dest,shield,q.off,-.1,actorOpacity,0,t,q.projection)
            : showGear && gear?.grip === 'dual' ? (dest:Painter) => drawGear(dest,gear,q.off,q.offAngle,actorOpacity,0,t,q.projection) : undefined
          if(enabled.has('character'))renderKnight(p,q.body,clip?.loop ? u*2*Math.PI : u*span,actorOpacity,main,off,armor)
          else { off?.(p); main?.(p) }
        }
        if((enabled.has('trail') || trails && enabled.has('weapon')) && trail.length) paintTrail(p,c,sampled,trail,u,opacity,gear!)
        if(spell)spellCues(p,spell,source!,[q.body.root,-25],at,u,layer,c,seed,settings,opacity,enabled)
      }
      if((trails || enabled.has('impact') || enabled.has('projectile')) && melee && (settings.power ?? 1)>0) for(const [i,hit] of hits.entries()){
        const a=t-impactTimes[i]
        if((trails || enabled.has('impact')) && a>=0 && a<.45){
          const art={ p,c,t:Math.min(.99,a/.45),s:(11+history!.hits[i].power*7)*(settings.radius ?? 1)*Math.sqrt(settings.power ?? 1),n:8,from:q.main,to:hit.at,
            at:hit.at,f:opacity*(1-a/.45),seed:seed+i*71,layer }
          corona(art)
          if(hit.ground && settings.shockwave!==0)shockwave({...art,at:[hit.at[0],0],s:art.s*1.25*(settings.shockwave ?? 1),n:2})
        }
        const fireAt=melee.strikes[i][0]-melee.strikes[i][1]*.32
        if((trails || enabled.has('projectile')) && gear?.grip==='bow' && u>=fireAt&&u<=melee.strikes[i][0]) {
          const release=sampled(fireAt)
          arrow({ p,c,t:(u-fireAt)/(melee.strikes[i][0]-fireAt),s:24,n:5,from:release.tip,to:hit.at,at:hit.at,f:opacity,seed,layer })
        }
      }
      if(trails || enabled.has('impact'))particles.draw(p,layer,c)
      if(body && enabled.has('character'))actorParticles.draw(p,layer,characterPalette)
      if (layer==='front' && debug?.length) {
        const cyan = '#71f4dd', yellow = '#ffe27b'
        const dot = (point:Point,color = cyan) => p.pixel(point[0],point[1],color,3)
        const line = (a:Point,b:Point,color = cyan) => stroke(p,a,b,.6,color,.85)
        const rig = solveKnight(q.body)
        const xy = ([x,y]:readonly number[]):Point => [x+rig.root,y]
        if (debug.includes('bones') || debug.includes('joints')) for (const limb of [...rig.arms,...rig.legs]) {
          if (debug.includes('bones')) { line(xy(limb.start),xy(limb.joint));line(xy(limb.joint),xy(limb.end)) }
          if (debug.includes('joints')) dot(xy(limb.joint),yellow)
        }
        if (debug.includes('sockets')) { dot(q.main);dot(q.off);line(q.main,q.tip) }
        if (debug.includes('launch')) dot(source ?? q.main,yellow)
        if (debug.includes('impact')) dot(at,yellow)
        if (debug.includes('pivot')) { line([-4,0],[4,0]);line([0,-4],[0,4]) }
        if (debug.includes('ground')) { for (const foot of rig.feet) dot(xy(foot));line([-100,0],[100,0]) }
        if (debug.includes('hitbox') && subject) {
          const [x,y] = [at[0],settings.targetY ?? 0]
          line([x-15,y],[x-15,y-target.height],yellow);line([x+15,y],[x+15,y-target.height],yellow)
          line([x-15,y-target.height],[x+15,y-target.height],yellow);line([x-15,y],[x+15,y],yellow)
        }
        if (debug.includes('bounds')) {
          const l=-Math.floor(size[0]/2)+2,r=-l-1,top=-origin[1]+2,bottom=size[1]-origin[1]-3
          line([l,top],[r,top]);line([l,bottom],[r,bottom]);line([l,top],[l,bottom]);line([r,top],[r,bottom])
        }
        if (debug.includes('particles')) for (let i=0;i<Math.ceil((particles.size+material.size+dust.size+actorParticles.size)/4);i++) p.plot(i-55,5,ink(cyan))
      }
      if((trails || enabled.has('spell')) && spell?.harmless && u>spell.release && u<spell.release+.22){
        sigil({p,c,t:(u-spell.release)/.22,s:14,n:6,from:q.main,to:at,at:[q.body.root,0],f:opacity*.42,seed,layer})
      }
    },
  }
}
