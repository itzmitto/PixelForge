import { useEffect, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import type { Effect } from '../effects/catalog.ts'
import { exportModes, exportRates, renderSets, standardExport } from '../engine/export/options.ts'
import type { AtlasOptions } from '../engine/export/options.ts'
import type { Presentation } from '../engine/program.ts'
import { NumberField, SelectField } from './SelectField.tsx'

interface Props { effect: Effect; presentation: Presentation; studio: boolean; options?: AtlasOptions; onOptionsChange?: (options: AtlasOptions) => void; fullSequence?: boolean; staticSprite?: boolean; character?:boolean }

export function ExportControls({ effect,presentation,studio,options,onOptionsChange,fullSequence,staticSprite,character }: Props) {
  const [local,setValues]=useState(standardExport)
  const values = options ?? local
  const square=values.width===values.height ? values.width*values.scale : -1
  const job = useRef<AbortController>(undefined)
  const [progress,setProgress] = useState(0)
  useEffect(() => () => job.current?.abort(),[])
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const change=<K extends keyof AtlasOptions>(key:K,value:AtlasOptions[K])=>{ const next={...values,[key]:value}; if (onOptionsChange) onOptionsChange(next);else setValues(next) }
  async function save(override?: Partial<AtlasOptions>){
    if (job.current) return
    const current = job.current = new AbortController()
    setBusy(true);setError('');setProgress(0)
    try {
      const { exportAnimation }=await import('../engine/sprite-export.ts')
      const requested = {...values,...override}
      const file=await exportAnimation(effect,presentation,studio ? requested : {...requested,set:'combat',separated:false},{ signal:current.signal,progress:(done,total) => setProgress(Math.round(done/total*100)) })
      current.signal.throwIfAborted()
      const url=URL.createObjectURL(file.data)
      const link=document.createElement('a')
      link.href=url
      link.download=file.name
      link.click()
      setTimeout(()=>URL.revokeObjectURL(url),2000)
    } catch (reason) {
      if (!current.signal.aborted) setError(reason instanceof Error ? reason.message : 'Animation export failed.')
    } finally { job.current = undefined;setBusy(false) }
  }
  return <details className="inspector-group">
    <summary>Sprite export</summary>
    <div className="settings-fields">
      <SelectField name="Format" value={values.mode} onChange={next=>change('mode',next as AtlasOptions['mode'])} options={Object.entries(exportModes)} />
      {studio && <SelectField name="Render set" value={values.set} onChange={next=>change('set',next as AtlasOptions['set'])} options={Object.entries(renderSets)} />}
      {character && <SelectField name="Square frame" value={[0,64,128,256,512].includes(square) ? square : -1}
        options={[[0,'Native stage'],[64,'64 pixels (crop)'],[128,'128 pixels'],[256,'256 pixels'],[512,'512 pixels'],[-1,'Custom']]} onChange={next => {
          const size=Number(next)
          if (size<0) return
          const dimension=Math.min(128,size)
          const adjusted={...values,width:dimension,height:dimension,scale:size>128 ? size/128 : 1}
          if (onOptionsChange) onOptionsChange(adjusted);else setValues(adjusted)
        }} />}
      <SelectField name="Timing" value={values.timing} onChange={next=>change('timing',next as AtlasOptions['timing'])}
        options={[[ 'frames','Frame count' ],[ 'native','Native duration' ],[ 'custom','Custom duration' ]]} />
      <SelectField name="Loop mode" value={values.loopMode ?? 'source'} onChange={next=>change('loopMode',next as AtlasOptions['loopMode'])}
        options={[[ 'source','Original' ],[ 'one-shot','One-shot' ],[ 'loop','Loop' ],[ 'ping-pong','Ping-pong' ]]} />
      <SelectField name="Export FPS" value={values.fps} onChange={next=>change('fps',Number(next))}
        options={exportRates.map(value=>[value,`${value} fps`])} />
      {values.timing==='frames' && <NumberField name="Frames" value={values.count} min={1} max={12000} onChange={value => change('count',value)} />}
      {values.timing==='custom' && <label>Seconds<input className="number-field" type="number" min=".05" max="3600" step=".05"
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
    {fullSequence && <button className="secondary-button" disabled={busy} onClick={() => { void save({timing:'native'}) }}>Export full duration</button>}
    {staticSprite && <button className="secondary-button" disabled={busy} onClick={() => { void save({mode:'sheet',timing:'frames',count:1,background:null}) }}>Export first frame PNG</button>}
    {busy && <div className="studio-actions"><progress aria-label="Export progress" max={100} value={progress} /><button className="secondary-button" onClick={() => job.current?.abort()}>Cancel export</button></div>}
    {error && <p role="alert">{error}</p>}
  </details>
}
