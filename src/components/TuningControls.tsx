import { targets } from '../characters/targets.ts'
import { knights } from '../characters/knights.ts'
import type { Armor } from '../characters/knights.ts'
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
  const armor: Armor = value.armor ?? knights[value.knight]
  const change = <K extends keyof Armor>(key:K,next:Armor[K]) => onChange({...value,armor:{...armor,[key]:next}},'armor-'+key)
  return <div className="settings-fields">
    <SelectField name="Base knight" value={value.knight} options={Object.entries(knights).map(([id,item]) => [id,item.name])} onChange={knight => onChange({...value,knight:knight as CombatSettings['knight'],armor:undefined})} />
    <SelectField name="Helmet" value={armor.helmet} options={Object.values(knights).map(item => [item.helmet,item.helmet])} onChange={item => change('helmet',item as Armor['helmet'])} />
    {['Armor shadow','Secondary armor','Primary armor','Armor highlight','Edge highlight'].map((name,i) => <label key={name}>{name}<input type="color" value={armor.metal[i]} onChange={event => {
      const color=event.currentTarget.value
      change('metal',armor.metal.map((old,j) => i===j ? color : old) as unknown as Armor['metal'])
    }} /></label>)}
    <label>Visor<input type="color" value={armor.visor} onChange={event => change('visor',event.currentTarget.value)} /></label>
    <label>Belt<input type="color" value={armor.belt ?? '#9f754c'} onChange={event => change('belt',event.currentTarget.value)} /></label>
    <label>Cape color<input type="color" value={armor.cloth[2]} onChange={event => {
      const color=event.currentTarget.value
      const n=Number.parseInt(color.slice(1),16)
      change('cloth',armor.cloth.map((_,i) => '#'+[16,8,0].map(bits => Math.round(Math.min(255,((n>>bits)&255)*(.44+i*.28))).toString(16).padStart(2,'0')).join('')) as unknown as Armor['cloth'])
    }} /></label>
    {([['shoulder','Shoulder armor',.4,1.8],['chest','Chest armor',.6,1.5],['gauntlets','Gauntlets',.6,1.5],['boots','Boots',.6,1.5],['cape','Cape length',0,2],['visorLight','Visor emission',0,2]] as const).map(([key,name,min,max]) =>
      <NumberField key={key} name={name} value={armor[key] ?? 1} min={min} max={max} step={.05} range onChange={amount => change(key,amount)} />)}
    <label className="glow-field"><input type="checkbox" checked={armor.cape>0} onChange={event => change('cape',event.currentTarget.checked ? 1 : 0)} /> Show cape</label>
    <label className="glow-field"><input type="checkbox" checked={value.shield ?? false} onChange={event => onChange({...value,shield:event.currentTarget.checked})} /> Equip shield</label>
    <SelectField name="Weapon" value={value.weapon} options={[[ 'auto','Action weapon' ],[ 'none','Unarmed' ],...weaponOptions]} onChange={weapon => onChange({...value,weapon:weapon as CombatSettings['weapon']})} />
    <button className="secondary-button" onClick={() => onChange({...value,armor:undefined,shield:undefined})}>Reset armor</button>
  </div>
}

export function TargetTuningControls({value,onChange}: TuningProps) {
  const tuning = value.targetTuning ?? {}
  const change = <K extends keyof TargetTuning>(key:K,next:TargetTuning[K]) => onChange({...value,targetTuning:{...tuning,[key]:next}},'target-'+key)
  return <div className="settings-fields">
    <SelectField name="Base target" value={value.target} options={Object.entries(targets).map(([id,item]) => [id,item.name])} onChange={target => onChange({...value,target:target as CombatSettings['target']})} />
    <SelectField name="Stance" value={tuning.stance ?? 'idle'} options={[[ 'idle','Idle' ],[ 'blocking','Blocking' ]]} onChange={item => change('stance',item as TargetTuning['stance'])} />
    <SelectField name="Target facing" value={tuning.facing ?? 'left'} options={[[ 'left','Left' ],[ 'right','Right' ]]} onChange={item => change('facing',item as TargetTuning['facing'])} />
    {([['mass','Mass',.25,3],['resistance','Knockback resistance',0,1],['recovery','Recovery speed',.25,3],['stiffness','Spring stiffness',.25,3],['damping','Damping',.25,3],
      ['armor','Armor strength',.25,3],['elemental','Elemental resistance',0,1],['burn','Burn duration',0,3],['freeze','Freeze duration',0,3]] as const).map(([key,name,min,max]) =>
      <NumberField key={key} name={name} value={tuning[key] ?? targetTuning[key]} min={min} max={max} step={.05} range onChange={amount => change(key,amount)} />)}
    <NumberField name="Health" value={tuning.health ?? targetTuning.health} min={1} max={10000} onChange={amount => change('health',amount)} />
  </div>
}
