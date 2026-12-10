import { animations } from '../characters/animations/catalog.ts'
import { knights } from '../characters/knights.ts'
import { targets } from '../characters/targets.ts'
import { statusPalette } from '../engine/combat/scene.ts'
import type { CombatSettings } from '../engine/combat/settings.ts'
import type { Action } from '../engine/combat/timeline.ts'
import { TargetTuningControls } from './TuningControls.tsx'
import { hasProjectileSpeed, poseRates, sceneLayers } from '../engine/combat/timeline.ts'
import { arsenal } from '../weapons/catalog.ts'
import { NumberField, SelectField } from './SelectField.tsx'

interface Props { value: CombatSettings; onChange: (value: CombatSettings,group?: string) => void; action?: Action; defaultSeed: number; blendSeconds: number; onBlendChange: (seconds:number)=>void }

export function CombatControls({ value, onChange, defaultSeed, blendSeconds, onBlendChange, action }: Props) {
  const change = <K extends keyof CombatSettings>(key: K, next: CombatSettings[K],group?: string) => onChange({ ...value, [key]:next },group)
  const active = value.animation==='action' ? action : { clip:value.animation }
  const spell = active && 'spell' in active ? active.spell : undefined
  const hit = !!active && ('melee' in active || 'spell' in active && !active.spell.harmless && !!active.spell.hits.length)
  const melee = active && 'melee' in active
  const particles = hit || !!active && 'clip' in active && animations[active.clip].events.some(event => event.type==='footstep')
  return <>
    <details className="inspector-group" open>
      <summary>Combat setup</summary>
      <div className="settings-fields">
        <SelectField name="Character" value={value.knight} onChange={next=>onChange({...value,knight:next as CombatSettings['knight'],armor:undefined})}
          options={Object.entries(knights).map(([id,item])=>[id,item[0]])} />
        <SelectField name="Animation" value={value.animation} onChange={next=>change('animation',next as CombatSettings['animation'])}
          options={[[ 'action','Effect action' ],...Object.entries(animations).map(([id,item])=>[id,item.name] as const)]} />
        <SelectField name="Weapon" value={value.weapon} onChange={next=>change('weapon',next as CombatSettings['weapon'])}
          options={[[ 'auto','Action weapon' ],[ 'none','Unarmed' ],...Object.entries(arsenal).map(([id,item])=>[id,item.name] as const)]} />
        <SelectField name="Target" value={value.targetCharacter ? 'character/'+value.targetCharacter : value.target} onChange={next=> {
          if (next.startsWith('character/')) change('targetCharacter',next.slice(10) as CombatSettings['knight'])
          else onChange({...value,target:next as CombatSettings['target'],targetCharacter:undefined})
        }} options={[...Object.entries(targets).map(([id,item])=>[id,item.name] as const),
          ...Object.entries(knights).map(([id,item]) => ['character/'+id,item[0]] as const)]} />
        <SelectField name="Facing" value={value.facing} onChange={next=>change('facing',next as CombatSettings['facing'])}
          options={[[ 'right','Right' ],[ 'left','Left' ]]} />
        <SelectField name="Pose rate" value={value.poseRate} onChange={next=>change('poseRate',Number(next) as CombatSettings['poseRate'])}
          options={poseRates.map(number=>[number,`${number} fps`])} />
      </div>
      <div className="settings-fields toggle-fields">
        <label className="glow-field"><input type="checkbox" checked={value.showActor} onChange={event=>change('showActor',event.target.checked)} /> Character and weapon</label>
        <label className="glow-field"><input type="checkbox" checked={value.showTarget} onChange={event=>change('showTarget',event.target.checked)} /> Target</label>
        <label className="glow-field"><input type="checkbox" checked={value.ground} onChange={event=>change('ground',event.target.checked)} /> Ground shadows</label>
        <label className="glow-field"><input type="checkbox" checked={value.smooth} onChange={event=>change('smooth',event.target.checked)} /> Interpolate poses</label>
        <label className="glow-field"><input type="checkbox" checked={value.health} onChange={event=>change('health',event.target.checked)} /> Target health</label>
        <label className="glow-field"><input type="checkbox" checked={value.damage} onChange={event=>change('damage',event.target.checked)} /> Damage numbers</label>
      </div>
    </details>
    <details className="inspector-group">
      <summary>Motion and effects</summary>
      <label>Clip transition <small>{blendSeconds.toFixed(2)} s</small>
        <input type="range" min={0} max={.8} step={.02} value={blendSeconds} onChange={event=>onBlendChange(event.target.valueAsNumber)} />
      </label>
      <div className="settings-fields">
        <SelectField name="Element" value={value.element} onChange={next=>change('element',next as CombatSettings['element'])}
          options={[[ 'original','Original' ],...Object.keys(statusPalette).map(id=>[id,id[0].toUpperCase()+id.slice(1)] as const)]} />
        <label>Seed<input className="number-field" type="number" min={0} max={4294967295}
          value={value.seed ?? ''} placeholder={String(defaultSeed)}
          onChange={event=>{const n=event.target.valueAsNumber;change('seed',Number.isFinite(n) ? n>>>0 : undefined)}} /></label>
        {([
          ['distance','Target horizontal position',-100,120,1],['attackRate','Attack rate',0.5,2,.05],
          ['hitStop','Hit-stop',0,2,.05],['knockback','Knockback',0,2,.05],
          ['intensity','Particle count',0,2,.05],['lifetime','Particle life',0.25,2,.05],
          ['scale','Spell size',0.5,1.6,.05],['lighting','Lighting',0,2,.05],
        ] as const).filter(([key]) => (key!=='knockback' && key!=='hitStop' || hit) && (key!=='lifetime' && key!=='intensity' || particles) && (key!=='scale' || !!spell) && (key!=='distance' || !active || !('clip' in active))).map(([key,label,min,max,step])=>
          <label key={key}>{label} <small>{value[key]}</small>
            <input type="range" min={min} max={max} step={step} value={value[key]} onChange={event=>change(key,event.target.valueAsNumber,key)} />
          </label>)}
      </div>
      <p className="mono layer-label">Preview and full export layers</p>
      <div className="settings-fields toggle-fields">
        {sceneLayers.filter(layer => !['spell','projectile','impact'].includes(layer)).map(layer=><label key={layer} className="glow-field">
          <input type="checkbox" checked={value.layers.includes(layer)}
            onChange={event=>change('layers',event.target.checked ? [...value.layers,layer] : value.layers.filter(item=>item!==layer))} />
          {layer[0].toUpperCase()+layer.slice(1)}
        </label>)}
      </div>
    </details>
    <details className="inspector-group"><summary>Stage, camera and physics</summary><div className="settings-fields">
      {([['actorX','Character X',-48,48,1,0],['actorY','Character elevation',-48,32,1,0],['targetY','Target elevation',-48,32,1,0],['groundY','Ground height',-28,28,1,0],
        ['stageWidth','Stage width',128,512,1,256],['stageHeight','Stage height',96,320,1,144],['cameraX','Camera pan X',-128,128,1,0],['cameraY','Camera pan Y',-96,96,1,0],['cameraZoom','Camera zoom',.25,3,.05,1],
        ['gravity','Particle gravity',0,3,.05,1],['drag','Particle drag',0,3,.05,1],['wind','Wind force',-100,100,1,0],['turbulence','Turbulence',0,3,.05,1],
        ['particleSize','Particle size',.25,3,.05,1],['spread','Particle spread',0,4,.05,1],['velocity','Particle velocity',0,4,.05,1],['cueCount','Spell density',.25,3,.05,1],
        ['projectileSpeed','Projectile speed',.55,2.4,.05,1],['shake','Screen shake',0,4,.05,1],['power','Impact intensity',0,4,.05,1],['radius','Impact radius',.25,3,.05,1],['shockwave','Shockwave size',0,3,.05,1]] as const).filter(([key]) =>
          (!['gravity','drag','wind','turbulence','particleSize','spread','velocity'].includes(key) || particles) && (key!=='cueCount' || !!spell) &&
          (key!=='projectileSpeed' || !!spell && hasProjectileSpeed(spell)) && (!['shake','power','targetY'].includes(key) || hit) && (!['radius','shockwave'].includes(key) || melee)).map(([key,name,min,max,step,initial]) =>
          <NumberField key={key} name={name} value={value[key] ?? initial} min={min} max={max} step={step} range={!['stageWidth','stageHeight'].includes(key)} onChange={amount => change(key,amount,key)} />)}
    </div></details>
    {hit && <details className="inspector-group"><summary>Target reactions</summary><TargetTuningControls value={value} onChange={onChange} /></details>}
  </>
}
