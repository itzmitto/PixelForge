import { targets } from '../characters/targets.ts'
import { characterViews, knights } from '../characters/knights.ts'
import { armorChoices, bodyKeys, clothRamp, getArmor } from '../characters/armor.ts'
import type { Armor } from '../characters/armor.ts'
import { arsenal } from '../weapons/catalog.ts'
import { weaponTuning } from '../weapons/geometry.ts'
import type { WeaponTuning } from '../weapons/geometry.ts'
import { targetTuning } from '../engine/combat/settings.ts'
import type { CombatSettings, TargetTuning } from '../engine/combat/settings.ts'
import { NumberField, SelectField } from './SelectField.tsx'

interface TuningProps { value: CombatSettings; onChange: (value: CombatSettings,group?: string) => void }
export const weaponOptions = Object.entries(arsenal).map(([id,item]) => [id,item.name] as const)

export function WeaponTuningControls({ value,onChange }: TuningProps) {
  const tuning = value.gear ?? {}
  const gear = arsenal[value.weapon==='auto' || value.weapon==='none' ? 'longsword' : value.weapon]
  const change = <K extends keyof WeaponTuning>(key:K,next:WeaponTuning[K]) => onChange({ ...value,gear:{...tuning,[key]:next} },'weapon-'+key)
  const cutting = ['blade','dual','thrust','heavy'].includes(gear.grip)
  const knobs = [
    ['length',cutting ? 'Blade length' : 'Length',.45,1.8],['width',cutting ? 'Blade width' : 'Width',.45,1.8],['handle','Handle length',.45,1.8],
    ['guard','Guard size',.45,1.8],['curvature','Blade curvature',-14,14],['weight','Weight',.5,2],['emissive','Emissive intensity',0,2],
    ['trailWidth','Trail thickness',0,2],['trailLife','Trail duration',0,2],
  ] as const
  return <div className="settings-fields">
    <SelectField name="Base weapon" value={value.weapon==='auto' || value.weapon==='none' ? 'longsword' : value.weapon} options={weaponOptions} onChange={weapon => onChange({...value,weapon:weapon as CombatSettings['weapon'],gear:undefined})} />
    <SelectField name="Enchantment" value={tuning.enchant ?? 'original'} options={['original','none','fire','ice','lightning','shadow','arcane','holy','poison','earth'].map(item => [item,item])} onChange={item => change('enchant',item==='original' ? undefined : item as WeaponTuning['enchant'])} />
    {knobs.filter(([key]) => (cutting || !['guard','curvature','trailWidth','trailLife'].includes(key)) && (gear.grip!=='shield' || key!=='handle') && (key!=='emissive' || tuning.enchant && tuning.enchant!=='none' || gear.element && tuning.enchant!=='none')).map(([key,name,min,max]) =>
      <NumberField key={key} name={name} value={tuning[key] ?? weaponTuning[key]} min={min} max={max} step={key==='curvature' ? 1 : .05} range onChange={amount => change(key,amount)} />)}
    {cutting && <><SelectField name="Blade shape" value={tuning.profile ?? 'original'} options={['original','pointed','broad'].map(item => [item,item])} onChange={item => change('profile',item as WeaponTuning['profile'])} />
      <SelectField name="Guard style" value={tuning.guardStyle ?? 'original'} options={['original','swept','straight'].map(item => [item,item])} onChange={item => change('guardStyle',item as WeaponTuning['guardStyle'])} /></>}
    {gear.grip!=='bow' && gear.grip!=='shield' && <SelectField name="Pommel" value={tuning.pommel ?? 'original'} options={['original','knob','spike'].map(item => [item,item])} onChange={item => change('pommel',item as WeaponTuning['pommel'])} />}
    {([['metal','Metal','#859ca8'],['gripColor','Handle','#644050'],['gem','Gem','#ca99e7'],['outline','Outline','#222439'],['highlight','Highlight','#edf3e6'],['trailColor','Trail','#ffe0a6']] as const)
      .filter(([key]) => (key!=='trailColor' || cutting) && (key!=='gem' || !!gear.glint) && (key!=='gripColor' || gear.grip!=='shield')).map(([key,name,color]) =>
        <label key={key}>{name}<input type="color" value={tuning[key] ?? color} onChange={event => change(key,event.currentTarget.value)} /></label>)}
    <button className="secondary-button" onClick={() => onChange({...value,gear:undefined})}>Reset weapon</button>
  </div>
}

export function KnightTuningControls({ value,onChange }: TuningProps) {
  const armor = getArmor(value.knight,value.armor)
  const { name,metal,cloth,visor,helmet,shoulder,cape }=armor
  const wearsCape=['cloak','ragged','split','mantle'].includes(armor.garment)
  const capeVisible=armor.capeVisible ?? (wearsCape && cape>0)
  const change = <K extends keyof Armor>(key:K,next:Armor[K]) => onChange({
    ...value,armor:{ name,metal,cloth,visor,helmet,shoulder,cape,...value.armor,[key]:next },
  },'armor-'+key)
  const labels = { helmet:'Helmet construction',visorStyle:'Visor',shoulderStyle:'Pauldrons',chestStyle:'Chest armor',gauntletStyle:'Gauntlets',bootStyle:'Boots' } as const
  const bodyLabels = { height:'Height',torso:'Torso length',shoulders:'Shoulder width',arms:'Arm length',legs:'Leg length',head:'Head size',
    pelvis:'Pelvis width',thickness:'Armor thickness',hands:'Hand size',feet:'Boot size',mass:'Mass' } as const
  return <>
    <div className="settings-fields">
      <SelectField name="Character" value={value.knight} options={Object.entries(knights).map(([id,item]) => [id,item[0]])} onChange={knight => onChange({...value,knight:knight as CombatSettings['knight'],armor:undefined})} />
      <SelectField name="View" value={value.view ?? 'three-quarter'} options={characterViews.map(view => [view,view[0].toUpperCase()+view.slice(1)])} onChange={view => onChange({...value,view:view as CombatSettings['view']})} />
      <SelectField name="Direction" value={value.facing} options={[[ 'right','Right' ],[ 'left','Left' ]]} onChange={facing => onChange({...value,facing:facing as CombatSettings['facing']})} />
      <SelectField name="Weapon" value={value.weapon} options={[[ 'auto','Animation or signature weapon' ],[ 'none','Unarmed' ],...weaponOptions]} onChange={weapon => onChange({...value,weapon:weapon as CombatSettings['weapon']})} />
      <label className="glow-field"><input type="checkbox" checked={value.shield ?? false} onChange={event => onChange({...value,shield:event.currentTarget.checked})} /> Equip shield</label>
      <label className="glow-field"><input type="checkbox" checked={armor.helmetVisible!==false} onChange={event => change('helmetVisible',event.currentTarget.checked)} /> Show helmet</label>
      <label className="glow-field"><input type="checkbox" checked={capeVisible} onChange={event => {
        const capeVisible=event.currentTarget.checked
        onChange({...value,armor:{ name,metal,cloth,visor,helmet,shoulder,...value.armor,capeVisible,cape:capeVisible && cape===0 ? 1 : cape }},'armor-capeVisible')
      }} /> Show cape</label>
      <NumberField name="Cape length" value={cape || 1} min={.2} max={1.6} step={.05} range onChange={amount => change('cape',amount)} />
      {(Object.keys(armorChoices) as (keyof typeof armorChoices)[]).map(key =>
        <SelectField key={key} name={labels[key]} value={armor[key]} options={armorChoices[key].map(item => [item,item[0].toUpperCase()+item.slice(1)])}
          onChange={item => change(key,item as Armor[typeof key])} />)}
      {([['shoulder','Pauldron size',.4,1.8],['chest','Chest width',.6,1.5],['gauntlets','Gauntlet size',.6,1.5],['boots','Boot size',.6,1.5]] as const).map(([key,label,min,max]) =>
        <NumberField key={key} name={label} value={armor[key] ?? 1} min={min} max={max} step={.05} range onChange={amount => change(key,amount)} />)}
    </div>
    <details className="inspector-group"><summary>Palette and finish</summary><div className="settings-fields">
      {['Armor shadow','Secondary armor','Primary armor','Armor highlight','Edge highlight'].map((label,i) => <label key={label}>{label}<input type="color" value={metal[i]} onChange={event => {
        const ramp=[...metal] as [string,string,string,string,string]
        ramp[i]=event.currentTarget.value
        change('metal',ramp)
      }} /></label>)}
      <label>Cape color<input type="color" value={cloth[2]} onChange={event => change('cloth',clothRamp(event.currentTarget.value))} /></label>
      {([['visor','Visor and emission',visor],['belt','Buckle',armor.trimRamp[3]],['trim','Ornament',armor.trimRamp[2]],['fabric','Underlayer',armor.fabricRamp[2]],['leather','Leather',armor.leatherRamp[2]]] as const)
        .map(([key,label,fallback]) => <label key={key}>{label}<input type="color" value={armor[key] ?? fallback} onChange={event => change(key,event.currentTarget.value)} /></label>)}
      {([['roughness','Metal roughness',1],['wear','Wear',1],['damage','Damage',1],['visorLight','Emission',2]] as const).map(([key,label,max]) =>
        <NumberField key={key} name={label} value={armor[key]} min={0} max={max} step={.05} range onChange={amount => change(key,amount)} />)}
    </div></details>
    <details className="inspector-group"><summary>Body proportions</summary><div className="settings-fields">
      {bodyKeys.map(key => <NumberField key={key} name={bodyLabels[key]} value={armor.body[key]} min={.55} max={key==='mass' ? 2 : 1.6} step={.025} range
        onChange={amount => change('body',{ ...value.armor?.body,[key]:amount })} />)}
    </div></details>
    <button className="secondary-button" onClick={() => onChange({...value,armor:undefined,shield:undefined})}>Reset armor</button>
  </>
}

export function TargetTuningControls({value,onChange}: TuningProps) {
  const tuning = value.targetTuning ?? {}
  const change = <K extends keyof TargetTuning>(key:K,next:TargetTuning[K]) => onChange({...value,targetTuning:{...tuning,[key]:next}},'target-'+key)
  return <div className="settings-fields">
    <SelectField name="Target character" value={value.targetCharacter ?? ''} options={[[ '','Practice target' ],...Object.entries(knights).map(([id,item]) => [id,item[0]] as const)]}
      onChange={id => onChange({...value,targetCharacter:id ? id as CombatSettings['knight'] : undefined})} />
    {!value.targetCharacter && <SelectField name="Base target" value={value.target} options={Object.entries(targets).map(([id,item]) => [id,item.name])} onChange={target => onChange({...value,target:target as CombatSettings['target']})} />}
    <SelectField name="Stance" value={tuning.stance ?? 'idle'} options={[[ 'idle','Idle' ],[ 'blocking','Blocking' ]]} onChange={item => change('stance',item as TargetTuning['stance'])} />
    <SelectField name="Target facing" value={tuning.facing ?? 'left'} options={[[ 'left','Left' ],[ 'right','Right' ]]} onChange={item => change('facing',item as TargetTuning['facing'])} />
    {([['mass','Mass',.25,3],['resistance','Knockback resistance',0,1],['recovery','Recovery speed',.25,3],['stiffness','Spring stiffness',.25,3],['damping','Damping',.25,3],
      ['armor','Armor strength',.25,3],['elemental','Elemental resistance',0,1],['burn','Burn duration',0,3],['freeze','Freeze duration',0,3]] as const).map(([key,name,min,max]) =>
      <NumberField key={key} name={name} value={tuning[key] ?? targetTuning[key]} min={min} max={max} step={.05} range onChange={amount => change(key,amount)} />)}
    <NumberField name="Health" value={tuning.health ?? targetTuning.health} min={1} max={10000} onChange={amount => change('health',amount)} />
  </div>
}
