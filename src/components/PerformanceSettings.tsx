import { performanceModes } from '../state.ts'
import type { GalleryPreferences } from '../state.ts'

export function PerformanceSettings({ settings,change,sort,setSort,characters = false }: {
  settings:GalleryPreferences; change:(value:GalleryPreferences)=>void; sort:string;setSort:(value:string)=>void; characters?:boolean
}) {
  return <details className="preview-settings">
    <summary>Preview settings</summary>
    <div>
      <label>Performance mode<select value={settings.mode} onChange={event=>{
        const mode=event.target.value as GalleryPreferences['mode']
        change({...settings,...performanceModes[mode],mode})
      }}>{Object.keys(performanceModes).map(mode=><option key={mode}>{mode}</option>)}</select></label>
      <label>Gallery FPS<input type="number" min={8} max={30} value={settings.fps}
        onChange={event=>change({...settings,fps:Math.min(30,Math.max(8,event.target.valueAsNumber||8))})} /></label>
      <label>Animated previews<input type="number" min={1} max={24} value={settings.max}
        onChange={event=>change({...settings,max:Math.min(24,Math.max(1,event.target.valueAsNumber||1))})} /></label>
      <label><input type="checkbox" checked={settings.hoverOnly} onChange={event=>change({...settings,hoverOnly:event.target.checked})} /> Hover or keyboard focus only</label>
      <label>Order<select value={sort} onChange={event=>setSort(event.target.value)}><option value="catalog">Catalog</option><option value="name">Name</option>{characters ? <option value="category">Character category</option> : <option value="duration">Duration</option>}</select></label>
    </div>
  </details>
}
