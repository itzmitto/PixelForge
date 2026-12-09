import { animations } from '../../characters/animations/catalog.ts'
import { knights } from '../../characters/knights.ts'
import { drawTarget, targets } from '../../characters/targets.ts'
import type { TargetHit, Status } from '../../characters/targets.ts'
import { poly, stroke } from '../../effects/combat-actor.ts'
import { renderKnight, solveKnight } from '../../effects/combat-knight-rig.ts'
import { drawTargetShadow } from '../../effects/training-dummy.ts'
import { arrow } from '../../effects/repertoire/projectiles.ts'
import { corona, shockwave, sigil } from '../../effects/repertoire/fields.ts'
import type { Anchor, Spell } from '../../effects/repertoire/types.ts'
import { arsenal, shield } from '../../weapons/catalog.ts'
import { drawGear } from '../../weapons/geometry.ts'
import type { Gear } from '../../weapons/geometry.ts'
import { impactShake, pointMix } from '../combat.ts'
import type { Painter } from '../painter.ts'
import type { Palette, Point } from '../pixels.ts'
import { SIM_HZ } from '../program.ts'
import type { Layer } from '../program.ts'
import { clamp } from '../shapes.ts'
import { preparePose, weaponMotion } from './choreography.ts'
import type { StagedPose } from './choreography.ts'
import { CombatParticles } from './particles.ts'
import type { ParticleKind } from './particles.ts'
import { standardCombat } from './settings.ts'
import type { CombatSettings } from './settings.ts'
import { timeline, wallTime } from './timeline.ts'
import type { Action, Marker } from './timeline.ts'
import { transformPainter } from './transform.ts'

export const actionSize = [256,144] as const
export const actionOrigin = [128,110] as const

export const statusPalette: Record<Status, Palette> = {
  physical: ['#30273e','#624c62','#9d7379','#d5a78b','#f4d0a6','#fff5dc'],
  fire: ['#30192e','#683044','#bc442e','#ef773e','#ffc863','#fff5bc'],
  ice: ['#172747','#385879','#3e94bd','#7cd3df','#bef7ef','#faffff'],
  lightning: ['#282149','#47418f','#667cdc','#a1b6ff','#caeaff','#f8ffff'],
  water: ['#152346','#254975','#317d9d','#4dbbdb','#96e0eb','#e4ffff'],
  earth: ['#2b2235','#55424c','#90644c','#c68c5c','#e7ba78','#fff0bc'],
  wind: ['#1b303a','#355760','#537e78','#87b7a3','#bee3cd','#f7fff0'],
  arcane: ['#272042','#544080','#8358a8','#b778d2','#e1b5ed','#fff0fd'],
  shadow: ['#181328','#37203e','#6b345e','#9a4a8f','#cf79be','#ffcced'],
  holy: ['#31273b','#725145','#b1804d','#e3b160','#f9d883','#fff9da'],
  poison: ['#232540','#3b4554','#667646','#99ac48','#cbd96e','#f2ffc4'],
  nature: ['#1e2d38','#3a5443','#5b8847','#8fba5a','#c1db8a','#f0f9ce'],
}
const impactKind: Record<Status, TargetHit['kind']> = {
  physical: 'blade',fire:'fire',ice:'frost',lightning:'shock',water:'arrow',earth:'earth',
  wind:'wind',arcane:'arcane',shadow:'shadow',holy:'holy',poison:'poison',nature:'blade',
}
const statusParticles: Record<Status, ParticleKind> = {
  physical:'spark',fire:'ember',ice:'ice',lightning:'arc',water:'droplet',earth:'debris',wind:'trail',
  arcane:'rune',shadow:'ash',holy:'magic',poison:'cloud',nature:'leaf',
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
        case 'staff': selected = 'firestaff'; break
        case 'onehand': case 'twohand': selected = 'none'; break
        default: selected = 'longsword'
      }
    }
  }
  return selected === 'none' ? undefined : arsenal[selected]
}

function paintTrail(p: Painter, palette: Palette, sample: (u: number) => StagedPose, gear: Gear, action: Action, target: Point, u: number, opacity: number) {
  if (gear.grip === 'bow' || gear.grip === 'cast' || gear.grip === 'shield') return
  const strikes = weaponMotion(gear, action, target)
  for (const [hit,wind,,,,,hand] of strikes) {
    const start = hit-wind*.32, end = hit+.068
    if (u < start || u > end+.093) continue
    const decay = clamp(1-(u-end)/.093)
    const age = Math.max(start,u-.102)
    let pair = sample(age)
    for (let i=1;i<=9;i++){
      const q=sample(age+(Math.min(end,u)-age)*i/9)
      const off=hand === 1
      const oldTip=off ? pair.offTip : pair.tip
      const tip=off ? q.offTip : q.tip
      const oldGrip=off ? pair.off : pair.main
      const grip=off ? q.off : q.main
      const a=pointMix(oldGrip,oldTip,.47), b=pointMix(grip,tip,.49)
      poly(p,[a,oldTip,tip,b],palette[i>5?3:2],opacity*decay*(.24+i*.047))
      stroke(p,oldTip,tip,i>6?.9:.6,palette[i>6?5:3],opacity*decay*(.28+i*.069))
      pair=q
    }
  }
}

function spellCues(p: Painter, spell: Spell, source: Point, caster: Point, destination: Point, u: number, layer: Layer,
  palette: Palette, seed: number, settings: CombatSettings, opacity: number) {
  for (const [i,[render,begin,end,anchor,size,count]] of spell.cues.entries()) {
    if (u <= begin || u >= end) continue
    const t=(u-begin)/(end-begin)
    const points: Record<Anchor,Point> = { caster, target: destination, source, self: [caster[0],0],
      ground: [destination[0],0], sky: [destination[0],-78], path: pointMix(source,destination,t) }
    const travels = anchor === 'path' || anchor === 'sky'
    const from = travels ? points[anchor === 'sky' ? 'sky' : 'source'] : points[anchor]
    const to = travels ? destination : points[anchor]
    render({ p,c:palette,t,s:size*settings.scale,n:count ?? 7,seed:seed+i*317,layer,
      f:opacity*Math.min(1,t*8,(1-t)*5), from,to,at:points[anchor] })
  }
}

export function prepareScene(input: Action, settings: CombatSettings = standardCombat, seed = 1) {
  const action: Action = settings.animation === 'action' ? input : { clip: settings.animation }
  const spell = 'spell' in action ? action.spell : undefined
  const melee = 'melee' in action ? action.melee : undefined
  const clip = 'clip' in action ? animations[action.clip] : undefined
  const gear = chooseGear(action, settings)
  const motionGear = gear ?? (melee ? arsenal[melee.gear] : undefined)
  const target = targets[settings.target]
  const at: Point = [settings.distance, -target.height*.61]
  const history = !('clip' in action) ? timeline(action,motionGear,at,settings.hitStop,settings.attackRate) : undefined
  const duration = history?.duration ?? clip!.duration / settings.attackRate
  const span = history?.span ?? duration
  const markers: readonly Marker[] = history?.markers ?? clip!.events.map(event => ({
    type: event.type === 'hit' ? 'contact' : event.type, time: event.time/settings.attackRate,
  }))
  const progress = history?.progress ?? ((t:number)=>t/duration)
  const status = settings.element === 'original' ? spell?.status ?? gear?.element ?? 'physical' : settings.element
  const hits: TargetHit[] = (history?.hits ?? []).map(hit => {
    const block=target.guard > 0 && hit.power < 1.24
    return { ...hit, status, power: hit.power * settings.knockback * (block ? 1-target.guard*.68 : 1)/target.mass,
      damage: Math.max(1,Math.round(hit.power*29*(block ? 1-target.guard : 1))),
      kind: status === 'physical' && gear?.grip === 'heavy' ? 'blunt' : status === 'physical' && gear?.grip === 'bow' ? 'arrow' : impactKind[status],
    }
  })
  const pose = preparePose(action, motionGear,at)
  const sampled = (u: number) => pose(u,span,settings.poseRate,true)
  const sampleCue = spell ? sampled(spell.release) : undefined
  const source = sampleCue ? (gear?.grip === 'cast' ? sampleCue.tip : sampleCue.main) : undefined
  let fields: [CombatParticles, CombatParticles, CombatParticles] | undefined
  const impactTimes = hits.map(hit=>wallTime(hit.time,hits))
  const poseNow = (t: number) => {
    const u = progress(t)
    const contact = history?.hits.some(hit=>Math.abs(u*span-hit.time)<1e-8)
    return pose(u,span,settings.poseRate,settings.smooth || !!contact)
  }
  const steps = markers.filter(marker => marker.type === 'footstep')
  let tick=0,nextHit=0,nextStep=0
  let cachedTime = -1
  let current: StagedPose | undefined
  const enabled = new Set(settings.layers)
  const burstKind = settings.element === 'original' ? spell?.particle ?? statusParticles[status] : statusParticles[status]

  function advance(t: number, [particles,material,dust]: NonNullable<typeof fields>) {
    const ticks=Math.floor(t*SIM_HZ+1e-8)
    if(ticks<tick){
      tick=nextHit=nextStep=0
      particles.clear();material.clear();dust.clear()
    }
    while(tick<ticks){
      tick++
      const time=tick/SIM_HZ
      while(nextHit<hits.length && impactTimes[nextHit]<=time+1e-8) {
        const hit=hits[nextHit]
        if (!spell?.harmless) {
          const value=history!.hits[nextHit].power
          particles.burst(burstKind,hit.at,Math.round((8+value*10)*settings.intensity),value,settings.lifetime,seed+nextHit*563,0.82)
          if (spell && status==='fire') particles.burst('smoke',hit.at,Math.round(5*settings.intensity),value,settings.lifetime,seed+nextHit*91+48)
          if (!spell) particles.burst('spark',hit.at,Math.round(12*settings.intensity),value,settings.lifetime,seed+7103+nextHit)
          material.burst(target.material,hit.at,Math.round((5+value*6)*settings.intensity),value,settings.lifetime,seed+nextHit*91+318,.57)
        }
        nextHit++
      }
      while(nextStep<steps.length && steps[nextStep].time<=time){
        const q=sampled(progress(steps[nextStep].time))
        dust.burst('dust',[q.body.root+5,-1],Math.round(9*settings.intensity),.71,settings.lifetime,seed+318+nextStep)
        nextStep++
      }
      particles.step(1/SIM_HZ)
      material.step(1/SIM_HZ)
      dust.step(1/SIM_HZ)
    }
  }

  return {
    duration, markers, status, weapon:gear?.name, animation:'clip' in action ? action.clip : undefined, loop: clip?.loop ?? false, span,
    sockets(time: number) {
      const q=poseNow(time)
      const rig=solveKnight(q.body)
      const project=([x,y,z]: readonly [number,number,number]) => [Math.round(actionOrigin[0]+(x+rig.root)*(settings.facing==='left'?-1:1)),Math.round(actionOrigin[1]+y),Math.round(z)]
      return { weapon:project(rig.sockets.weapon), shield:project(rig.sockets.shield), cape:project(rig.sockets.cape) }
    },
    shake: (time: number) => impactShake(time,history?.hits ?? []),
    draw(painter: Painter, time: number, layer: Layer, palette: Palette, actors: boolean) {
      const t=Math.min(duration,Math.max(0,time))
      if(!clip && t>=duration-1e-6)return
      const u=progress(t)
      const p=transformPainter(painter,[0,0],settings.facing==='left',enabled.has('light') ? settings.lighting : 0,true)
      const c=palette
      const opacity=clip ? 1 : Math.min(1,(1-t/duration)*18)
      const actorOpacity = opacity * (spell?.style === 'blink' ? clamp(Math.abs(u-spell.release-.018)/.079) : 1)
      const body=actors && settings.showActor
      const subject=actors && settings.showTarget && !clip
      fields ??= [new CombatParticles(),new CombatParticles(),new CombatParticles()]
      const [particles,material,dust] = fields
      if(cachedTime!==t){
        advance(t,fields)
        current=poseNow(t)
        cachedTime=t
      }
      const q=current!
      const trails=enabled.has(layer)
      if(layer==='back'){
        if(actors && settings.ground && enabled.has('ground')){
          if(body)drawTargetShadow(p,q.body.root,actorOpacity*.88)
          if(subject)drawTargetShadow(p,at[0],opacity)
          dust.draw(p,layer,statusPalette.earth)
        }
        if(trails && spell)spellCues(p,spell,source!,[q.body.root,-25],at,u,layer,c,seed,settings,opacity)
      } else {
        if(subject && enabled.has('target')) {
          drawTarget(p,settings.target,at[0],u*span,t,spell?.harmless ? [] : hits,opacity,settings.health,settings.damage)
          material.draw(p,'front',statusPalette.earth)
        }
        if(body && (enabled.has('character') || enabled.has('weapon'))) {
          const showGear = enabled.has('weapon')
          const main = showGear && gear ? (dest:Painter) => drawGear(dest,gear,q.main,q.angle,actorOpacity,q.draw,t) : undefined
          const off = showGear && q.shield ? (dest:Painter) => drawGear(dest,shield,q.off,-.1,actorOpacity,0,t)
            : showGear && gear?.grip === 'dual' ? (dest:Painter) => drawGear(dest,gear,q.off,q.offAngle,actorOpacity,0,t) : undefined
          if(enabled.has('character'))renderKnight(p,q.body,clip?.loop ? u*2*Math.PI : u*span,actorOpacity,main,off,knights[settings.knight])
          else { off?.(p); main?.(p) }
        }
        if(trails && gear) paintTrail(p,c,sampled,gear,action,at,u,opacity)
        if(trails && spell)spellCues(p,spell,source!,[q.body.root,-25],at,u,layer,c,seed,settings,opacity)
      }
      if(trails && melee) for(const [i,hit] of hits.entries()){
        const a=t-impactTimes[i]
        if(a>=0&&a<.45){
          const art={ p,c,t:Math.min(.99,a/.45),s:11+history!.hits[i].power*7,n:8,from:q.main,to:hit.at,
            at:hit.at,f:opacity*(1-a/.45),seed:seed+i*71,layer }
          corona(art)
          if(hit.ground)shockwave({...art,at:[hit.at[0],0],s:art.s*1.25,n:2})
        }
        const fireAt=melee.strikes[i][0]-melee.strikes[i][1]*.32
        if(gear?.grip==='bow'&&u>=fireAt&&u<=melee.strikes[i][0]) {
          const release=sampled(fireAt)
          arrow({ p,c,t:(u-fireAt)/(melee.strikes[i][0]-fireAt),s:24,n:5,from:release.tip,to:hit.at,at:hit.at,f:opacity,seed,layer })
        }
      }
      if(trails)particles.draw(p,layer,c)
      if(trails && spell?.harmless && u>spell.release && u<spell.release+.22){
        sigil({p,c,t:(u-spell.release)/.22,s:14,n:6,from:q.main,to:at,at:[q.body.root,0],f:opacity*.42,seed,layer})
      }
    },
  }
}
