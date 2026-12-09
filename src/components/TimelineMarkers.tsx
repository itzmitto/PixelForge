import type { Marker } from '../engine/combat/timeline.ts'

export function TimelineMarkers({ markers, frames, fps, onSeek }: { markers: readonly Marker[]; frames: number; fps: number; onSeek: (frame: number) => void }) {
  const visible = markers.filter(marker=>['wind-up','contact','release','recovery','footstep'].includes(marker.type))
  if (!visible.length) return null
  return <div className="timeline-markers" aria-label="Animation events">
    {visible.map(({type,time},index)=>{
      const frame=Math.min(frames-1,Math.ceil(time*fps-1e-8))
      return <button key={index} type="button" className="timeline-marker" data-type={type}
        style={{left:`${(frame/Math.max(1,frames-1))*100}%`}}
        title={`${type} · ${time.toFixed(2)} s`} aria-label={`Seek to ${type} at ${time.toFixed(2)} seconds`}
        onClick={()=>onSeek(frame)} />
    })}
  </div>
}
