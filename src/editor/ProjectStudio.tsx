import { useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { getArmor } from '../characters/armor.ts'
import { characterAttack, knights } from '../characters/knights.ts'
import { animationEffect, configureCombatEffect } from '../effects/repertoire/effect.ts'
import { arsenal } from '../weapons/catalog.ts'
import { animations } from '../characters/animations/catalog.ts'
import { EffectCanvas, combatStageStyle } from '../components/EffectCanvas.tsx'
import { CombatControls } from '../components/CombatControls.tsx'
import { ExportControls } from '../components/ExportControls.tsx'
import { KnightTuningControls, TargetTuningControls, WeaponTuningControls } from '../components/TuningControls.tsx'
import { NumberField, SelectField } from '../components/SelectField.tsx'
import type { ClipId } from '../characters/animations/catalog.ts'
import { poseRates } from '../engine/combat/timeline.ts'
import { overlays } from '../engine/combat/settings.ts'
import type { Overlay } from '../engine/combat/settings.ts'
import type { Effect } from '../effects/catalog.ts'
import type { Palette } from '../engine/pixels.ts'
import { statusPalette } from '../engine/combat/palettes.ts'
import { editorShortcut,useHistory } from './history.ts'
import { deleteProject,downloadProject,importProject,listProjects,saveProject } from './project-storage.ts'
import { buildProject, projectSources } from './project-render.ts'
import { ClipEditor } from './ClipEditor.tsx'
import { TimelineEditor } from './TimelineEditor.tsx'
import { endOf,lengthOf,maxClips,maxProjectFrames,newClip,newProject,projectFromDraft,projectFPS,projectKinds,startOf,tracks,usesSource } from './project-model.ts'
import type { CharacterSelection,Clip,Project,ProjectKind,StudioDraft,Track } from './project-model.ts'

const panels = { scene:'Combat Studio',spell:'Spell Builder',combo:'Combo Builder',timeline:'Timeline',knight:'Character Studio',weapon:'Weapon Studio',target:'Targets',saved:'Saved Projects' } as const
type Panel = keyof typeof panels
const emptySources = new Map<string,Effect>()
const spellTracks = ['spell','projectile','particle','status','ground','impact','trail','light','character','target','marker'] as const
const comboTracks = ['action','character','movement','weapon','projectile','impact','target','camera','shake','marker'] as const

export const prepareCharacter = getArmor

export default function ProjectStudio({draft,open,characterRequest,reducedMotion,onClose}: {
  draft:StudioDraft; open:boolean; characterRequest?:CharacterSelection; reducedMotion:boolean; onClose:()=>void
}) {
  const initial = draft.effect
  const [first] = useState(() => projectFromDraft(draft))
  const history = useHistory(first)
  const { change,reset }=history
  const [activeDraft,setActiveDraft]=useState(draft)
  const [activeRequest,setActiveRequest]=useState<CharacterSelection>()
  const [runtime]=useState(() => ({}))
  const [previewAnimation,setPreviewAnimation]=useState<ClipId | 'equipment'>()
  const [previewFPS,setPreviewFPS]=useState(30)
  const [signatureAttack,setSignatureAttack]=useState(false)
  const project = history.value
  const renderProject = useDeferredValue(project)
  const [panel,setPanel] = useState<Panel>(first.kind==='spell' && draft.appearance ? 'spell' : 'scene')
  const [selectedId,setSelected] = useState(first.clips[0].id)
  const [track,setTrack] = useState<Track>(first.clips[0].track)
  const [weaponSwing,setWeaponSwing] = useState(false)
  const [placement,setPlacement] = useState('after')
  const [playing,setPlaying] = useState(!reducedMotion)
  const [restart,setRestart] = useState(0)
  const [solo,setSolo] = useState<string>()
  const [debug,setDebug] = useState<Overlay[]>([])
  const [saved,setSaved] = useState<Project[]>([])
  const [savedQuery,setSavedQuery] = useState('')
  const [savedSort,setSavedSort] = useState('recent')
  const [message,setMessage] = useState('')
  const [error,setError] = useState('')
  const [retry,setRetry] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const scrubber = useRef<HTMLInputElement>(null)
  const readout = useRef<HTMLOutputElement>(null)
  const playhead = useRef<HTMLDivElement>(null)
  const seek = useRef<((frame:number)=>void) | null>(null)
  const position = useRef(0)
  const removed = useRef(new Set<string>())
  const selected = project.clips.find(clip => clip.id===selectedId)
  const design = panel==='weapon' || panel==='target' ? panel : undefined
  const characterPanel=panel==='knight'
  const characterMode=previewAnimation ?? (project.combat.animation==='action' ? 'idle' : project.combat.animation)
  const characterAnimation=characterMode==='equipment' ? 'combatIdle' : characterMode
  const characterEffect=useMemo(() => characterPanel ? animationEffect(characterAnimation) : undefined,[characterPanel,characterAnimation])
  const characterCombat=useMemo(() => {
    const combat=renderProject.combat
    const weapon=knights[combat.knight][3]
    const signature=signatureAttack && arsenal[weapon].grip!=='cast' && combat.weapon==='auto'
    return { ...combat,animation:'action' as const,weapon:signature ? weapon : combat.weapon,
      actorX:38,actorY:0,stageWidth:160,stageHeight:128,groundY:0,showActor:true,showTarget:false,
      layers:['character','weapon','light'] as const,poseRate:60 as const,smooth:true }
  },[renderProject.combat,signatureAttack])
  const visualCharacter=useMemo(() => characterEffect ? configureCombatEffect(characterEffect,characterCombat,runtime,previewFPS).effect : undefined,
    [characterEffect,characterCombat,runtime,previewFPS])
  const renderModel = useMemo(() => {
    if (!design || renderProject.kind===design && !(design==='weapon' && weaponSwing)) return renderProject
    const swing = design==='weapon' && weaponSwing
    const preview = newProject('horizontal-slash',swing ? 'combo' : design)
    return { ...renderProject,id:renderProject.id+'-'+design+(swing ? '-swing' : ''),kind:swing ? 'scene' : design,clips:preview.clips,
      combat:{ ...renderProject.combat,animation:'action',
        showActor:true,showTarget:design==='target' || swing,health:design==='target' } } satisfies Project
  },[renderProject,design,weaponSwing])
  const sourceKey = useMemo(() => renderModel.clips.filter(clip => usesSource(clip.track)).map(clip => clip.effect).sort().filter((id,i,all) => i===0 || id!==all[i-1]).join(','),[renderModel.clips])
  const [sources,setSources] = useState<{ key:string; effects:ReadonlyMap<string,Effect> }>()
  const ready = panel==='saved' || characterPanel ? undefined : sourceKey ? (sources?.key===sourceKey ? sources.effects : undefined) : emptySources
  const timelineModel = useMemo(() => ready ? buildProject(renderModel,ready,solo,debug) : undefined,[renderModel,ready,solo,debug])
  const liveModel = visualCharacter ?? timelineModel
  const exportModel = useMemo(() => ready && renderProject===project ? buildProject(renderModel,ready) : undefined,[project,ready,renderProject,renderModel])
  const timeline = panel==='scene' || panel==='spell' || panel==='combo' || panel==='timeline'
  const playlist = panel==='spell' ? spellTracks : panel==='combo' ? comboTracks : Object.keys(tracks) as Track[]
  const playbackFPS = liveModel?.fps ?? projectFPS
  const frames = liveModel?.frames ?? (solo ? selected?.duration ?? 1 : lengthOf(project))
  const range = project.range && !solo && !characterPanel ? [Math.min(frames-1,project.range[0]),Math.min(frames-1,project.range[1])] as const : undefined

  if (draft!==activeDraft) {
    setActiveDraft(draft)
    const next=projectFromDraft(draft)
    reset(next)
    setPanel(next.kind==='spell' && draft.appearance ? 'spell' : 'scene')
    setSelected(next.clips[0].id);setTrack(next.clips[0].track);setSolo(undefined)
    setPreviewAnimation(undefined);setSignatureAttack(false);setRestart(value => value+1)
  }
  if (characterRequest!==activeRequest) {
    setActiveRequest(characterRequest)
    if (characterRequest) {
      const { id,mode,facing }=characterRequest
      change(current => ({ ...current,combat:{...current.combat,knight:id,facing,armor:current.combat.knight===id ? current.combat.armor : undefined} }))
      setPanel('knight');setSolo(undefined)
      setSignatureAttack(mode==='sword')
      setPreviewAnimation(mode==='sword' ? characterAttack(arsenal[knights[id][3]].grip) : mode)
      setPlaying(!reducedMotion && mode!=='equipment');setRestart(value => value+1)
    }
  }
  useLayoutEffect(() => {
    if (!open) return
    const node = dialog.current
    const opener = document.activeElement
    node?.showModal()
    close.current?.focus()
    return () => { node?.close();if (opener instanceof HTMLElement) opener.focus() }
  },[open])
  useEffect(() => {
    let current = true
    void listProjects().then(projects => { if (current) setSaved(projects) },reason => { if (current) setError(String(reason)) })
    return () => { current=false }
  },[])
  useEffect(() => {
    if (!sourceKey || panel==='saved' || characterPanel || !open || sources?.key===sourceKey) return
    const controller = new AbortController()
    void projectSources(sourceKey.split(','),controller.signal).then(effects => {
      if (!controller.signal.aborted) setSources({ key:sourceKey,effects })
    },reason => { if (!controller.signal.aborted) setError(String(reason)) })
    return () => controller.abort()
  },[sourceKey,retry,panel,open,sources?.key,characterPanel])

  const persist = useCallback(async (value: Project,notice = false) => {
    if (removed.current.has(value.id)) return
    const snapshot = { ...value,name:value.name.trim() || 'Untitled '+value.kind,updated:Date.now(),clips:value.clips.map(clip => ({ ...clip,name:clip.name.trim() || tracks[clip.track] })) }
    try {
      await saveProject(snapshot)
      if (removed.current.has(snapshot.id)) return
      setSaved(records => [...records.filter(record => record.id!==snapshot.id),snapshot])
      if (notice) setMessage('Saved locally')
    } catch (reason) { setError(reason instanceof Error ? reason.message : String(reason)) }
  },[])
  useEffect(() => {
    if (project===first) return
    const timer = setTimeout(() => { void persist(project) },650)
    return () => clearTimeout(timer)
  },[project,first,persist])
  function onFrame(frame:number) {
    position.current = frame
    const label = `${frame+1} / ${frames} frames · ${(frame/playbackFPS).toFixed(2)} s`
    if (scrubber.current) { scrubber.current.value = String(frame);scrubber.current.setAttribute('aria-valuetext',label) }
    if (readout.current) readout.current.value = label
    if (playhead.current) playhead.current.style.left = `${100*frame/frames}%`
  }
  const onEnd = useCallback(() => setPlaying(false),[])
  const jump = (frame:number) => { seek.current?.(frame);setPlaying(false) }
  function updateClip(value: Clip,group?: string) {
    history.change(project => ({ ...project,clips:project.clips.map(clip => clip.id===value.id ? value : clip) }),group ? value.id+'-'+group : undefined)
  }
  function pick(clip: Clip) { setSelected(clip.id);setTrack(clip.track) }
  function addClip() {
    if (project.clips.length>=maxClips) return
    const start = placement==='after' ? project.clips.length ? lengthOf(project) : 0 : placement==='parallel' ? (selected ? startOf(selected) : 0) : position.current
    if (start>=maxProjectFrames) return
    const clip = newClip(playlist.includes(track as never) ? track : playlist[0],selected?.effect ?? initial,start)
    clip.duration=Math.min(clip.duration,maxProjectFrames-start)
    if (clip.track==='camera') clip.keys.push({ id:crypto.randomUUID(),frame:0,property:'scaleX',value:1.15,curve:'linear' },{ id:crypto.randomUUID(),frame:0,property:'scaleY',value:1.15,curve:'linear' })
    if (clip.track==='shake') clip.keys.push({ id:crypto.randomUUID(),frame:0,property:'x',value:5,curve:'linear' },{ id:crypto.randomUUID(),frame:0,property:'y',value:3,curve:'linear' })
    history.change({...project,clips:[...project.clips,clip]});pick(clip)
  }
  function removeClip() {
    if (!selected) return
    history.change({...project,clips:project.clips.filter(clip => clip.id!==selected.id)})
    if (solo===selected.id) setSolo(undefined)
  }
  function duplicateClip() {
    if (!selected || project.clips.length>=maxClips) return
    const next = { ...structuredClone(selected),id:crypto.randomUUID(),name:(selected.name+' copy').slice(0,120) }
    history.change({...project,clips:[...project.clips,next]});pick(next)
  }
  function moveClip(delta: number) {
    const index = project.clips.findIndex(clip => clip.id===selectedId)
    const next = index+delta, clips = [...project.clips]
    if (!clips[next] || index<0) return
    const a=clips[index],b=clips[next]
    if (b.start+b.delay+b.duration <= a.start+a.delay && delta<0 || a.start+a.delay+a.duration <= b.start+b.delay && delta>0) {
      const early = delta<0 ? b : a,late = delta<0 ? a : b
      const gap = startOf(late)-endOf(early)
      const repositioned = { ...late,start:early.start,delay:early.delay }
      clips[next] = delta<0 ? repositioned : {...early,start:endOf(repositioned)+gap,delay:0}
      clips[index] = delta<0 ? {...early,start:endOf(repositioned)+gap,delay:0} : repositioned
    } else { clips[index]=b;clips[next]=a }
    history.change({...project,clips})
  }
  function activate(next: Project) {
    if (project!==first) void persist(project)
    history.reset(next)
    setPanel(next.kind==='palette' || next.kind==='export' ? 'scene' : next.kind)
    setSelected(next.clips[0]?.id ?? '')
    setTrack(next.clips[0]?.track ?? 'action')
    setSolo(undefined);setPreviewAnimation(undefined);setSignatureAttack(false);position.current=0;setRestart(value => value+1);setMessage('');setError('')
  }
  function choosePanel(next: Panel) {
    setPanel(next);setSolo(undefined);if (next==='knight') setRestart(value => value+1)
    if (next==='spell') setTrack('spell')
    if (next==='combo') setTrack('action')
  }
  function saveAs(kind: ProjectKind) {
    const next = { ...project,kind,id:crypto.randomUUID(),favorite:false,name:(project.name+' '+kind).slice(0,120) }
    if (kind==='weapon' || kind==='knight' || kind==='target') {
      const template = newProject(initial,kind)
      const combat = kind==='knight' ? {...next.combat,animation:'idle' as const} : kind==='target' ? {...next.combat,animation:'action' as const,health:true} : next.combat
      void persist({...next,clips:template.clips,combat,export:{...next.export,timing:'native'}},true)
    } else void persist(next,true)
  }
  async function removeProject(id:string) {
    if (!window.confirm('Delete this saved project?')) return
    removed.current.add(id)
    try {
      await deleteProject(id)
      setSaved(records => records.filter(record => record.id!==id))
      if (id===project.id) history.reset({ ...project,id:crypto.randomUUID(),favorite:false })
    } catch (reason) { removed.current.delete(id);setError(String(reason)) }
  }
  function closeStudio() { if (project!==first) void persist(project);onClose() }

  return <dialog className="inspector project-studio" ref={dialog} aria-labelledby="project-title" onCancel={event => {event.preventDefault();if (solo) setSolo(undefined);else closeStudio()}} onKeyDown={event => {
    const key = editorShortcut(event.nativeEvent)
    if (key==='undo') history.undo()
    else if (key==='redo') history.redo()
    else if (key==='save') void persist(project,true)
    else if (panel==='saved') return
    else if (key==='delete' && timeline) removeClip()
    else if (key===' ') setPlaying(value => !value)
    else if (key==='r') setRestart(value => value+1)
    else if (key==='f') scrubber.current?.focus()
    else if (key==='home') jump(range?.[0] ?? 0)
    else if (key==='end') jump(range?.[1] ?? frames-1)
    else if (key==='arrowleft' || key==='arrowright') jump(position.current+(key==='arrowleft' ? -1 : 1)*(event.shiftKey ? 10 : 1))
    else return
    event.preventDefault()
  }}>
    <div className="inspector-inner">
      <header className="inspector-header"><div><p className="eyebrow">PIXELFORGE STUDIO</p><h2 id="project-title">{panels[panel]}</h2></div>
        <button className="icon-button" ref={close} aria-label="Close Combat Studio" onClick={closeStudio}><X size={21} /></button></header>
      <nav className="studio-actions studio-tabs" aria-label="Editor modes">{(Object.keys(panels) as Panel[]).map(id => <button key={id} className="secondary-button" aria-current={panel===id ? 'page' : undefined} onClick={() => choosePanel(id)}>{panels[id]}</button>)}</nav>
      {error && <p role="alert" className="studio-message">{error} <button className="secondary-button" onClick={() => {setError('');setRetry(value => value+1)}}>Retry</button></p>}
      {message && <p role="status" className="studio-message">{message}</p>}
      {panel==='saved' ? <section className="inspector-settings">
        <div className="studio-actions"><input className="number-field" type="search" placeholder="Search projects" aria-label="Search projects" value={savedQuery} onChange={event => setSavedQuery(event.currentTarget.value)} />
          <SelectField name="Sort" value={savedSort} options={[[ 'recent','Recently edited' ],[ 'name','Name' ],[ 'favorite','Favorites first' ]]} onChange={setSavedSort} />
          <label>Import project<input type="file" accept=".json,application/json" onChange={event => {
            const file=event.currentTarget.files?.[0];event.currentTarget.value=''
            if (file) void importProject(file).then(next => {activate(next);void persist(next,true)},reason => setError(String(reason)))
          }} /></label></div>
        {saved.filter(item => `${item.name} ${item.kind}`.toLowerCase().includes(savedQuery.toLowerCase())).sort((a,b) => savedSort==='name' ? a.name.localeCompare(b.name) : savedSort==='favorite' ? Number(b.favorite)-Number(a.favorite) || b.updated-a.updated : b.updated-a.updated).map(item =>
          <div className="saved-project studio-actions" key={item.id}><strong>{item.name}</strong><small>{item.kind}</small>
            <button className="secondary-button" onClick={() => activate(item)}>Open</button>
            <button className="secondary-button" aria-pressed={item.favorite} onClick={() => { if (project.id===item.id) history.change({...project,favorite:!item.favorite});void persist({...item,favorite:!item.favorite}) }}>Favorite</button>
            <button className="secondary-button" onClick={() => { void persist({...item,id:crypto.randomUUID(),name:(item.name+' copy').slice(0,120)},true) }}>Duplicate</button>
            <button className="secondary-button" onClick={() => downloadProject(item)}>Export project</button>
            <button className="secondary-button" onClick={() => { void removeProject(item.id) }}>Delete</button></div>)}
        {!saved.length && <p className="inspector-description">Saved projects and presets appear here.</p>}
      </section> : <>
        <div className="studio-actions studio-project-bar">
          <label>Project name<input className="number-field" maxLength={120} value={project.name} onChange={event => { const name=event.currentTarget.value;history.change({...project,name},'name') }} /></label>
          <SelectField name="Create project" value="" options={[[ '','Choose type' ],...projectKinds.map(kind => [kind,kind] as const)]} onChange={kind => { if (kind) activate(newProject(initial,kind as ProjectKind)) }} />
          <button className="secondary-button" onClick={() => { void persist(project,true) }}>Save</button>
          <button className="secondary-button" onClick={() => downloadProject({...project,name:project.name.trim() || 'Untitled '+project.kind,clips:project.clips.map(clip => ({...clip,name:clip.name.trim() || tracks[clip.track]}))})}>Export project</button>
          <button className="secondary-button" disabled={!history.canUndo} onClick={history.undo}>Undo</button><button className="secondary-button" disabled={!history.canRedo} onClick={history.redo}>Redo</button>
        </div>
        <div className="inspector-body">
          <div className="preview-panel min-w-0">
            <div className="inspector-stage" data-combat data-ground={project.combat.ground} style={{...combatStageStyle(liveModel ? {...liveModel,characters:true} : {size:[256,144]}), ...(project.background ? {background:project.background} : {})}} data-background={project.background ? 'Custom' : 'Checkerboard'} role="img" aria-label="Project preview">
              <EffectCanvas effect={liveModel} playing={open && playing && (!characterPanel || characterMode!=='equipment')} loop={project.loop} parameters={characterPanel ? { debug } : undefined} range={range} restart={restart} ref={seek} onFrame={onFrame} onEnd={onEnd} />
              {!liveModel && <span className="stage-status mono" role="status">Preparing project preview…</span>}
            </div>
            <div className="timeline"><output className="mono timeline-readout" ref={readout} aria-live="off" />
              <input ref={scrubber} className="frame-scrubber" type="range" min={0} max={frames-1} defaultValue={0} aria-label="Project playhead" onInput={event => jump(event.currentTarget.valueAsNumber)} /></div>
            <div className="transport">
              <button className="primary-button" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
              <button className="secondary-button" onClick={() => setRestart(value => value+1)}>Restart</button>
              <button className="secondary-button" onClick={() => jump(position.current-1)}>Previous frame</button>
              <button className="secondary-button" onClick={() => jump(position.current+1)}>Next frame</button>
              <button className="secondary-button" aria-pressed={project.loop} onClick={() => history.change({...project,loop:!project.loop})}>Loop</button>
              {solo && <button className="secondary-button" onClick={() => {setSolo(undefined);setRestart(value => value+1)}}>Full sequence</button>}
            </div>
            {timeline && <TimelineEditor project={project} selected={selectedId} select={pick} track={track} selectTrack={setTrack} change={history.change} playhead={playhead} markers={solo ? undefined : liveModel?.markers} seek={jump} />}
          </div>
          <section className="inspector-settings" aria-label="Project settings">
            {project.kind!=='weapon' && <details className="inspector-group"><summary>Playback range and stage</summary><div className="settings-fields">
              <label className="glow-field"><input type="checkbox" checked={!!project.range} onChange={event => history.change({...project,range:event.currentTarget.checked ? [0,frames-1] : null})} /> Playback range</label>
              {project.range && <><NumberField name="First frame" value={range?.[0] ?? 0} min={0} max={range?.[1] ?? frames-1} onChange={value => history.change({...project,range:[value,range?.[1] ?? frames-1]},'range-first')} />
                <NumberField name="Last frame" value={range?.[1] ?? frames-1} min={range?.[0] ?? 0} max={frames-1} onChange={value => history.change({...project,range:[range?.[0] ?? 0,value]},'range-last')} /></>}
              <label className="glow-field"><input type="checkbox" checked={project.background===null} onChange={event => history.change({...project,background:event.currentTarget.checked ? null : '#1a2028'})} /> Transparent stage</label>
              {project.background && <label>Background<input type="color" value={project.background} onChange={event => history.change({...project,background:event.currentTarget.value},'background')} /></label>}
            </div></details>}
            {timeline && <details className="inspector-group" open><summary>{panel==='spell' ? 'Spell components' : 'Sequence clips'}</summary>
              <div className="settings-fields"><SelectField name="Add to track" value={playlist.includes(track as never) ? track : playlist[0]} options={playlist.map(id => [id,tracks[id]])} onChange={value => setTrack(value as Track)} />
                <SelectField name="Placement" value={placement} options={[[ 'after','After sequence' ],[ 'parallel','With selected clip' ],[ 'playhead','At playhead' ]]} onChange={setPlacement} /></div>
              <div className="studio-actions"><button className="secondary-button" disabled={project.clips.length>=maxClips} onClick={addClip}>Add {panel==='spell' ? 'component' : 'clip'}</button>
                <button className="secondary-button" disabled={!selected} onClick={duplicateClip}>Duplicate</button><button className="secondary-button" disabled={!selected} onClick={removeClip}>Remove</button>
                <button className="secondary-button" disabled={!selected} onClick={() => moveClip(-1)}>Move up</button><button className="secondary-button" disabled={!selected} onClick={() => moveClip(1)}>Move down</button>
                <button className="secondary-button" disabled={!selected} onClick={() => { setSolo(selectedId);setRestart(value => value+1);setPlaying(true) }}>Play clip</button></div>
              {selected && <ClipEditor key={selected.id} clip={selected} effect={ready?.get(selected.effect)} position={() => position.current+(solo ? startOf(selected) : 0)} seek={frame => jump(frame-(solo ? startOf(selected) : 0))} change={updateClip} />}
              {panel!=='timeline' && <button className="secondary-button" onClick={() => saveAs(panel)}>Save {panel}</button>}
            </details>}
            {panel==='scene' && <CombatControls value={project.combat} action={selected && ready?.get(selected.effect) && 'program' in ready.get(selected.effect)! ? (ready.get(selected.effect) as import('../effects/catalog.ts').AuthoredEffect).combat : undefined}
              onChange={(combat,group) => history.change({...project,combat},group)} defaultSeed={1} blendSeconds={(selected?.transition ?? 0)/projectFPS} onBlendChange={value => { if (selected) updateClip({...selected,transition:Math.round(value*projectFPS)},'transition') }} />}
            {characterPanel && <details className="inspector-group" open><summary>{knights[project.combat.knight][0]}</summary>
              <div className="settings-fields"><SelectField name="Preview animation" value={characterMode}
                options={[[ 'equipment','Equipment' ],...Object.entries(animations).map(([id,item]) => [id,item.name] as const)]} onChange={animation => {
                  setPreviewAnimation(animation as ClipId | 'equipment');setSignatureAttack(false);setRestart(value => value+1)
                  setPlaying(animation!=='equipment' && !reducedMotion)
                }} />
                <SelectField name="Playback FPS" value={previewFPS} options={poseRates.map(fps => [fps,`${fps} fps`])} onChange={fps => setPreviewFPS(Number(fps))} />
              </div>
              <KnightTuningControls value={project.combat} onChange={(combat,group) => history.change({...project,combat},group)} />
              <button className="secondary-button" onClick={() => saveAs('knight')}>Save character preset</button>
            </details>}

            {panel==='weapon' && <details className="inspector-group" open><summary>Weapon design</summary><button className="secondary-button" aria-pressed={weaponSwing} onClick={() => setWeaponSwing(!weaponSwing)}>Preview swing</button><WeaponTuningControls value={project.combat} onChange={(combat,group) => history.change({...project,combat},group)} /><button className="secondary-button" onClick={() => saveAs('weapon')}>Save weapon preset</button></details>}
            {panel==='target' && <details className="inspector-group" open><summary>Target design</summary><TargetTuningControls value={project.combat} onChange={(combat,group) => history.change({...project,combat},group)} /><button className="secondary-button" onClick={() => saveAs('target')}>Save target preset</button></details>}
            <details className="inspector-group"><summary>Apply a preset</summary>
              <SelectField name="Local preset" value="" options={[[ '','Choose preset' ],...saved.filter(item => ['weapon','knight','target','palette','timeline','export'].includes(item.kind)).map(item => [item.id,item.name] as const)]} onChange={id => {
                const preset = saved.find(item => item.id===id)
                if (!preset) return
                const combat = project.combat
                if (preset.kind==='weapon') history.change({...project,combat:{...combat,weapon:preset.combat.weapon,gear:preset.combat.gear}})
                if (preset.kind==='knight') history.change({...project,combat:{...combat,knight:preset.combat.knight,armor:preset.combat.armor,shield:preset.combat.shield,weapon:preset.combat.weapon,view:preset.combat.view,facing:preset.combat.facing}})
                if (preset.kind==='target') history.change({...project,combat:{...combat,target:preset.combat.target,targetCharacter:preset.combat.targetCharacter,targetTuning:preset.combat.targetTuning,health:preset.combat.health}})
                if (preset.kind==='palette') history.change({...project,palette:preset.palette})
                if (preset.kind==='timeline') history.change({...project,tracks:preset.tracks,range:preset.range,loop:preset.loop})
                if (preset.kind==='export') history.change({...project,export:preset.export})
              }} />
              <div className="swatches" aria-label="Project color gradient">{(project.palette ?? statusPalette.arcane).map((value,index) => <input key={index} aria-label={`Gradient stop ${index+1}`} type="color" value={value} onChange={event => {
                const color=event.currentTarget.value
                history.change({...project,palette:(project.palette ?? statusPalette.arcane).map((item,i) => i===index ? color : item) as unknown as Palette},'palette-'+index)
              }} />)}</div>
              <div className="studio-actions"><button className="secondary-button" onClick={() => saveAs('palette')}>Save palette</button><button className="secondary-button" onClick={() => saveAs('timeline')}>Save timeline setup</button><button className="secondary-button" onClick={() => saveAs('export')}>Save export settings</button></div>
            </details>
            {characterEffect && <ExportControls effect={characterEffect} presentation={{ combat:characterCombat }} studio character
              options={project.export} onOptionsChange={value => change({...project,export:value},'export')} fullSequence staticSprite />}
            {exportModel && <ExportControls effect={exportModel} presentation={{}} studio={!!exportModel.timelineCombat} options={project.export} onOptionsChange={value => history.change({...project,export:value},'export')} fullSequence staticSprite={renderModel.kind==='weapon'} />}
            <details className="inspector-group"><summary>Overlays and shortcuts</summary>
              <div className="settings-fields">{overlays.map(item => <label className="glow-field" key={item}><input type="checkbox" checked={debug.includes(item)} onChange={event => setDebug(event.currentTarget.checked ? [...debug,item] : debug.filter(value => item!==value))} /> {item}</label>)}</div>
              <p className="inspector-description">Space plays, R restarts, arrows step, Shift + arrows skip, Home and End seek, F focuses the playhead, Delete removes a clip, Ctrl or Cmd + S saves, and Ctrl or Cmd + Z undoes. Add Shift to redo.</p>
            </details>
          </section>
        </div>
      </>}
    </div>
  </dialog>
}
