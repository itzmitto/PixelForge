import { useState } from 'react'
import { Download } from 'lucide-react'
import type { Effect } from '../effects/catalog.ts'
import { exportModes, exportRates, frameCounts, renderSets, standardExport } from '../engine/export/options.ts'
import type { AtlasOptions } from '../engine/export/options.ts'
import type { Presentation } from '../engine/program.ts'
import { SelectField } from './SelectField.tsx'

interface Props { effect: Effect; presentation: Presentation; studio: boolean }

export function ExportControls({ effect,presentation,studio }: Props) {
  const [values,setValues]=useState(standardExport)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const change=<K extends keyof AtlasOptions>(key:K,value:AtlasOptions[K])=>setValues(prev=>({...prev,[key]:value}))
  async function save(){
    setBusy(true);setError('')
    try {
      const { exportAnimation }=await import('../engine/sprite-export.ts')
      const file=await exportAnimation(effect,presentation,studio ? values : {...values,set:'combat',separated:false})
      const url=URL.createObjectURL(file.data)
      const link=document.createElement('a')
      link.href=url
      link.download=file.name
      link.click()
      setTimeout(()=>URL.revokeObjectURL(url),2000)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Animation export failed.')
    } finally { setBusy(false) }
  }
  return <details className="inspector-group">
    <summary>Sprite export</summary>
    <div className="settings-fields">
      <SelectField name="Format" value={values.mode} onChange={next=>change('mode',next as AtlasOptions['mode'])} options={Object.entries(exportModes)} />
      {studio && <SelectField name="Render set" value={values.set} onChange={next=>change('set',next as AtlasOptions['set'])} options={Object.entries(renderSets)} />}
      <SelectField name="Timing" value={values.timing} onChange={next=>change('timing',next as AtlasOptions['timing'])}
        options={[[ 'frames','Frame count' ],[ 'native','Native duration' ],[ 'custom','Custom duration' ]]} />
      <SelectField name="Loop mode" value={values.loopMode ?? 'source'} onChange={next=>change('loopMode',next as AtlasOptions['loopMode'])}
        options={[[ 'source','Original' ],[ 'one-shot','One-shot' ],[ 'loop','Loop' ],[ 'ping-pong','Ping-pong' ]]} />
      <SelectField name="Export FPS" value={values.fps} onChange={next=>change('fps',Number(next))}
        options={exportRates.map(value=>[value,`${value} fps`])} />
      {values.timing==='frames' && <SelectField name="Frames" value={values.count} onChange={next=>change('count',Number(next))}
        options={frameCounts.map(value=>[value,String(value)])} />}
      {values.timing==='custom' && <label>Seconds<input className="number-field" type="number" min=".05" max="20" step=".05"
        value={values.seconds} onChange={event=>change('seconds',Number(event.target.value))} /></label>}
      {([
        ['columns','Atlas columns',1,240],['padding','Frame padding',0,64],['scale','Scale',1,6],
        ['width','Frame width',8,1024],['height','Frame height',8,1024],
      ] as const).map(([key,label,min,max])=>
        <label key={key}>{label}<input className="number-field" type="number" min={min} max={max}
          value={values[key] || (key==='padding' ? 0 : '')}
          placeholder={key==='width' ? String(effect.size[0]) : key==='height' ? String(effect.size[1]) : undefined}
          onChange={event=>change(key,Number(event.target.value))} /></label>)}
    </div>
    <div className="settings-fields toggle-fields">
      <label className="glow-field"><input type="checkbox" checked={values.background===null} onChange={event=>change('background',event.target.checked?null:'#191c24')} /> Transparent</label>
      {values.background && <label>Background color<input type="color" value={values.background} onChange={event=>change('background',event.target.value)} /></label>}
      {studio && values.mode==='complete' && <label className="glow-field"><input type="checkbox" checked={values.separated} onChange={event=>change('separated',event.target.checked)} /> Include separate layer atlases</label>}
    </div>
    <button className="secondary-button" disabled={busy} onClick={()=>{void save()}}><Download size={15} />{busy?'Rendering sprites…':'Download'}</button>
    {error && <p role="alert">{error}</p>}
  </details>
}
