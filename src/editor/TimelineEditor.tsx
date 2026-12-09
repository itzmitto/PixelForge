import { useState } from 'react'
import type { RefObject } from 'react'
import type { RasterEffect } from '../engine/program.ts'
import { endOf,lengthOf,projectFPS,startOf,tracks } from './project-model.ts'
import type { Clip, Project, Track } from './project-model.ts'

interface Props {
  project: Project
  selected?: string
  select: (clip: Clip) => void
  track: Track
  selectTrack: (track: Track) => void
  change: (update: (value: Project) => Project,group?: string) => void
  playhead: RefObject<HTMLDivElement | null>
  markers?: RasterEffect['markers']
  seek: (frame: number) => void
}

export function TimelineEditor({project,selected,select,track,selectTrack,change,playhead,markers,seek}: Props) {
  const [zoom,setZoom] = useState(1)
  const [snap,setSnap] = useState(1)
  const duration = lengthOf(project)
  const width = Math.min(120000,Math.max(360,duration*3*zoom))
  const step = Math.max(1,Math.ceil(duration/30/projectFPS))*projectFPS
  const percent = (frame: number) => `${100*frame/duration}%`
  function moveTrack(id: Track,delta: number) {
    change(project => {
      const rows = [...project.tracks]
      const index = rows.findIndex(row => row.id===id), next = index+delta
      if (!rows[next]) return project
      ;[rows[index],rows[next]] = [rows[next],rows[index]]
      return { ...project,tracks:rows }
    })
  }
  function editTrack(id: Track,key: 'visible'|'enabled'|'collapsed') {
    change(project => ({ ...project,tracks:project.tracks.map(row => row.id===id ? {...row,[key]:!row[key]} : row) }))
  }
  return <section className="timeline-editor" aria-label="Multi-track timeline">
    <div className="studio-actions timeline-settings">
      <label>Timeline zoom <input type="range" min={.25} max={5} step={.25} value={zoom} onChange={event => setZoom(event.currentTarget.valueAsNumber)} /></label>
      <label>Snap <select value={snap} onChange={event => setSnap(Number(event.currentTarget.value))}><option value={1}>Frame</option><option value={3}>0.1 seconds</option><option value={15}>0.5 seconds</option><option value={30}>1 second</option></select></label>
      <span className="mono">{(duration/projectFPS).toFixed(2)} s · {duration} frames</span>
    </div>
    <div className="timeline-scroll" tabIndex={0} aria-label="Scrollable timeline">
      <div className="timeline-grid" style={{ gridTemplateColumns:`10rem ${width}px` }}>
        <div className="track-label mono">Track</div>
        <div className="time-ruler" onPointerDown={event => {
          const box = event.currentTarget.getBoundingClientRect()
          seek(Math.min(duration-1,Math.max(0,Math.round((event.clientX-box.left)/box.width*duration/snap)*snap)))
        }}>
          {Array.from({ length:Math.ceil(duration/step) },(_,i) => <span className="mono" style={{ left:percent(i*step) }} key={i}>{i*step/projectFPS}s</span>)}
          {(markers ?? []).slice(0,700).filter(marker => ['contact','marker','release'].includes(marker.type)).map((marker,i) =>
            <button type="button" className="timeline-event" key={i} style={{ left:percent(marker.time*projectFPS) }} title={'label' in marker ? marker.label : marker.type}
              aria-label={('label' in marker ? marker.label : marker.type)+' at '+marker.time.toFixed(2)+' seconds'} onPointerDown={event => event.stopPropagation()} onClick={() => seek(Math.round(marker.time*projectFPS))} />)}
        </div>
        {project.tracks.map((row,index) => <div className="track-row" key={row.id}>
          <div className="track-label" data-selected={track===row.id}>
            <button onClick={() => selectTrack(row.id)} aria-pressed={track===row.id}>{tracks[row.id]}</button>
            <div className="track-buttons">
              <button title="Toggle track visibility" aria-label={'Visibility of '+tracks[row.id]} aria-pressed={row.visible} onClick={() => editTrack(row.id,'visible')}>V</button>
              <button title="Enable or disable track" aria-label={'Enable '+tracks[row.id]} aria-pressed={row.enabled} onClick={() => editTrack(row.id,'enabled')}>E</button>
              <button title="Collapse or expand track" aria-label={'Expand '+tracks[row.id]} aria-expanded={!row.collapsed} onClick={() => editTrack(row.id,'collapsed')}>{row.collapsed ? '+' : '−'}</button>
              <button disabled={index===0} aria-label={'Move '+tracks[row.id]+' up'} onClick={() => moveTrack(row.id,-1)}>↑</button>
              <button disabled={index===project.tracks.length-1} aria-label={'Move '+tracks[row.id]+' down'} onClick={() => moveTrack(row.id,1)}>↓</button>
            </div>
          </div>
          <div className="track-lane" data-disabled={!row.enabled || !row.visible} style={{ minHeight:row.collapsed ? 28 : 38 }}
            onDragOver={event => { if (event.dataTransfer.types.includes('text/x-pixelforge-clip')) event.preventDefault() }}
            onDrop={event => {
              event.preventDefault()
              const id = event.dataTransfer.getData('text/x-pixelforge-clip')
              const clip = project.clips.find(item => item.id===id)
              if (!clip || clip.track!==row.id) return
              const box = event.currentTarget.getBoundingClientRect()
              const start = Math.min(duration-1,Math.max(0,Math.round((event.clientX-box.left)/box.width*duration/snap)*snap-clip.delay))
              change(project => ({ ...project,clips:project.clips.map(item => item.id===id ? {...item,start} : item) }))
            }}>
            {!row.collapsed && project.clips.filter(clip => clip.track===row.id).map(clip => <button key={clip.id} className="timeline-clip" type="button" draggable aria-pressed={selected===clip.id}
              data-enabled={clip.enabled} title={`${clip.name}, ${startOf(clip)}–${endOf(clip)-1}`} style={{ left:percent(startOf(clip)),width:percent(clip.duration) }}
              onDragStart={event => { event.dataTransfer.setData('text/x-pixelforge-clip',clip.id);select(clip) }} onClick={() => { select(clip);seek(startOf(clip)) }}>
              {clip.name}{clip.keys.map(key => <i aria-hidden="true" key={key.id} style={{left:`${100*key.frame/clip.duration}%`}} />)}
            </button>)}
          </div>
        </div>)}
        <div className="playhead-lane" aria-hidden="true"><div className="timeline-playhead" ref={playhead} /></div>
      </div>
    </div>
  </section>
}
