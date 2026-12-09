import { useState } from 'react'
import { findEntry,library } from '../effects/library.ts'
import { weaponOptions } from '../components/TuningControls.tsx'
import { NumberField, SelectField } from '../components/SelectField.tsx'
import { animations } from '../characters/animations/catalog.ts'
import { targets } from '../characters/targets.ts'
import { statusPalette } from '../engine/combat/palettes.ts'
import type { CombatSettings } from '../engine/combat/settings.ts'
import { curves,maxProjectFrames,particleKinds,propertiesFor,propertyDefault,propertyLimits,tracks,usesSource } from './project-model.ts'
import type { Clip,Keyframe,Property,Track } from './project-model.ts'

interface Props { clip:Clip; position:()=>number; seek:(frame:number)=>void; change:(clip:Clip,group?:string)=>void; }
const effects = library.map(item => [item.id,item.name] as const)

export function ClipEditor({clip,position,seek,change}: Props) {
  const [selectedProperty,setProperty] = useState<Property>('x')
  const props = propertiesFor(clip.track)
  const property = props.includes(selectedProperty) ? selectedProperty : props[0]
  const entry = findEntry(clip.effect)
  const source = usesSource(clip.track)
  const combat = (source && !!entry?.target) || clip.track==='particle'
  const field = <K extends keyof Clip>(key:K,value:Clip[K],group?:string) => change({...clip,[key]:value},group)
  const tune = <K extends keyof CombatSettings>(key:K,value:CombatSettings[K] | undefined,group?:string) => field('combat',Object.fromEntries(Object.entries({...clip.combat,[key]:value}).filter(([,item]) => item!==undefined)),group)
  function setKey(next: Keyframe,group?: string) {
    field('keys',[...clip.keys.filter(key => key.id!==next.id && (key.property!==next.property || key.frame!==next.frame)),next],group)
  }
  function addKey() {
    const frame = Math.min(clip.duration-1,Math.max(0,position()-clip.start-clip.delay))
    const first = { id:crypto.randomUUID(),frame,curve:'linear' as const }
    setKey(property==='color' ? {...first,property,value:'#ff9854'} : {...first,property,value:Number(propertyDefault(property))})
  }
  return <>
    <div className="settings-fields">
      <label>Name<input className="number-field" maxLength={120} value={clip.name} onChange={event => field('name',event.currentTarget.value,'clip-name')} /></label>
      <SelectField name="Track" value={clip.track} options={Object.entries(tracks)} onChange={track => change({...clip,track:track as Track,keys:clip.keys.filter(key => propertiesFor(track as Track).includes(key.property))})} />
      {source && <SelectField name="Effect or action" value={clip.effect} options={effects} onChange={effect => {
        const next=findEntry(effect)!
        change({ ...clip,effect,name:clip.name===entry?.name ? next.name : clip.name })
      }} />}
      {clip.track==='particle' && <SelectField name="Emitter" value={clip.particle} options={particleKinds.map(kind => [kind,kind])} onChange={kind => field('particle',kind as Clip['particle'])} />}
      <NumberField name="Start frame" value={clip.start} min={0} max={maxProjectFrames-clip.delay-clip.duration} onChange={value => field('start',value,'start')} />
      <NumberField name="Delay frames" value={clip.delay} min={0} max={maxProjectFrames-clip.start-clip.duration} onChange={value => field('delay',value,'delay')} />
      <NumberField name="Duration frames" value={clip.duration} min={1} max={maxProjectFrames-clip.start-clip.delay} onChange={duration => change({...clip,duration,keys:clip.keys.filter(key => key.frame<duration)},'duration')} />
      {source || clip.track==='particle' ? <NumberField name="Playback speed" value={clip.speed} min={.05} max={8} step={.05} onChange={value => field('speed',value,'speed')} /> : null}
      {clip.track==='action' && <NumberField name="Pose transition frames" value={clip.transition} min={0} max={300} onChange={value => field('transition',value,'transition')} />}
      {clip.track!=='marker' && <NumberField name="Movement distance" value={clip.distance} min={-160} max={160} range onChange={value => field('distance',value,'distance')} />}
      {combat && clip.track!=='particle' && <>
        <SelectField name="Weapon" value={clip.combat.weapon ?? ''} options={[[ '','Project weapon' ],[ 'auto','Action weapon' ],[ 'none','Unarmed' ],...weaponOptions]} onChange={value => tune('weapon',value ? value as CombatSettings['weapon'] : undefined)} />
        <SelectField name="Character pose" value={clip.combat.animation ?? ''} options={[[ '','Project pose' ],[ 'action','Action pose' ],...Object.entries(animations).map(([id,item]) => [id,item.name] as const)]} onChange={value => tune('animation',value ? value as CombatSettings['animation'] : undefined)} />
        <SelectField name="Facing" value={clip.combat.facing ?? ''} options={[[ '','Project direction' ],[ 'left','Left' ],[ 'right','Right' ]]} onChange={value => tune('facing',value ? value as CombatSettings['facing'] : undefined)} />
        <SelectField name="Target" value={clip.combat.target ?? ''} options={[[ '','Project target' ],...Object.entries(targets).map(([id,target]) => [id,target.name] as const)]} onChange={value => tune('target',value ? value as CombatSettings['target'] : undefined)} />
        <SelectField name="Element" value={clip.combat.element ?? ''} options={[[ '','Project element' ],[ 'original','Source element' ],...Object.keys(statusPalette).map(id => [id,id] as const)]} onChange={value => tune('element',value ? value as CombatSettings['element'] : undefined)} />
      </>}
      {combat && <>
        <NumberField name="Impact strength" value={clip.combat.power ?? 1} min={0} max={4} step={.05} range onChange={value => tune('power',value,'power')} />
        <NumberField name="Particle life" value={clip.combat.lifetime ?? 1} min={.1} max={4} step={.05} range onChange={value => tune('lifetime',value,'life')} />
        <NumberField name="Particle gravity" value={clip.combat.gravity ?? 1} min={0} max={3} step={.05} range onChange={value => tune('gravity',value,'gravity')} />
        {clip.track!=='particle' && <NumberField name="Target knockback" value={clip.combat.knockback ?? 1} min={0} max={3} step={.05} range onChange={value => tune('knockback',value,'knockback')} />}
      </>}
      <label className="glow-field"><input type="checkbox" checked={clip.enabled} onChange={event => field('enabled',event.currentTarget.checked)} /> Enabled</label>
      {source && <label className="glow-field"><input type="checkbox" checked={clip.repeat} onChange={event => field('repeat',event.currentTarget.checked)} /> Repeat source</label>}
    </div>
    {!!props.length && <details className="inspector-group" open>
      <summary>Keyframes</summary>
      <div className="studio-actions"><SelectField name="Property" value={property} options={props.map(key => [key,key==='color' ? 'Color' : propertyLimits(key)[0]])} onChange={next => setProperty(next as Property)} />
        <button className="secondary-button" disabled={clip.keys.length>=256} onClick={addKey}>Add at playhead</button></div>
      <div className="keyframes-list">{clip.keys.filter(key => key.property===property).sort((a,b) => a.frame-b.frame).map(key => {
        const limits = key.property==='color' ? undefined : propertyLimits(key.property)
        return <div className="keyframe-row" key={key.id}>
          <NumberField name="Local frame" value={key.frame} min={0} max={clip.duration-1} onChange={frame => setKey({...key,frame},'key-time-'+key.id)} />
          {key.property==='color' ? <label>Color<input type="color" value={key.value} onChange={event => setKey({...key,value:event.currentTarget.value},'key-value-'+key.id)} /></label> :
            <NumberField name="Value" value={key.value} min={limits![1]} max={limits![2]} step={limits![3]} onChange={value => setKey({...key,value},'key-value-'+key.id)} />}
          <SelectField name="Interpolation" value={key.curve} options={curves.map(curve => [curve,curve])} onChange={curve => setKey({...key,curve:curve as Keyframe['curve']})} />
          <div className="studio-actions"><button className="secondary-button" onClick={() => seek(clip.start+clip.delay+key.frame)}>Go</button>
            <button className="secondary-button" disabled={clip.keys.length>=256 || key.frame>=clip.duration-1} onClick={() => setKey({...key,id:crypto.randomUUID(),frame:key.frame+1})}>Duplicate</button>
            <button className="secondary-button" onClick={() => field('keys',clip.keys.filter(item => item.id!==key.id))}>Delete</button></div>
        </div>
      })}</div>
    </details>}
  </>
}
