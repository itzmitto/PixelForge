import { useEffect, useState } from 'react'
import { diagnosticSnapshot, enableDiagnostics } from '../engine/diagnostics.ts'
import { playbackStats } from '../engine/playback.ts'
import { visibilityStats } from '../engine/visibility.ts'
import { previewStats } from '../engine/preview-sprites.ts'
import { preloadStats } from '../engine/preload.ts'
import { effectCacheStats } from '../effects/library.ts'

function snapshot() {
  return { ...diagnosticSnapshot(),...playbackStats(),...visibilityStats(),cache:effectCacheStats(),preload:preloadStats(),assets:previewStats() }
}
const time = (value?: number) => value===undefined ? '—' : `${value.toFixed(1)} ms`

export default function Diagnostics() {
  const [values,setValues] = useState(snapshot)
  useEffect(() => {
    enableDiagnostics(true)
    const timer = setInterval(() => setValues(snapshot()),500)
    return () => { clearInterval(timer);enableDiagnostics(false) }
  },[])
  return <dl className="details mono diagnostic-readout">
    <div><dt>Animations</dt><dd>{values.active} active</dd></div>
    <div><dt>Previews</dt><dd>{values.visible} visible · {values.offscreen} offscreen</dd></div>
    <div><dt>Preloads</dt><dd>{values.preload.queued+values.preload.loading} pending</dd></div>
    <div><dt>Effect cache</dt><dd>{values.cache.hits} hits · {values.cache.misses} misses</dd></div>
    <div><dt>Decoded sprites</dt><dd>{(values.assets.bytes/1048576).toFixed(1)} MiB</dd></div>
    <div><dt>Selection</dt><dd>{time(values.selection?.feedback)} feedback · {time(values.selection?.prepared)} prepared · {time(values.selection?.live)} live</dd></div>
    <div><dt>Playback</dt><dd>{values.fps} fps · {values.particles} particles</dd></div>
    <div><dt>CPU</dt><dd>{time(values.simulation)} simulation · {time(values.rendering)} rendering</dd></div>
  </dl>
}
