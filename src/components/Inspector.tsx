import { lazy, Suspense, useCallback, useDeferredValue, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Heart, Maximize, Minimize, Pause, Play, Repeat2, RotateCcw, StepBack, StepForward, X } from 'lucide-react'
import { palettes } from '../effects/taxonomy.ts'
import { findEntry, library } from '../effects/library.ts'
import type { KnightId } from '../characters/knights.ts'
import type { LibraryEntry } from '../effects/library.ts'
import type { Effect } from '../effects/catalog.ts'
import { FPS } from '../engine/pixels.ts'
import type { Palette } from '../engine/pixels.ts'
import type { StagedPose } from '../engine/combat/choreography.ts'
import { standardCombat, overlays } from '../engine/combat/settings.ts'
import type { Overlay } from '../engine/combat/settings.ts'
import type { configureCombatEffect } from '../effects/repertoire/effect.ts'
import { appearanceParameters, identityAppearance } from '../engine/appearance.ts'
import type { AppearanceKey } from '../engine/appearance.ts'
import type { StudioDraft } from '../editor/project-model.ts'
import { editorShortcut, useHistory } from '../editor/history.ts'
import { ExportControls } from './ExportControls.tsx'
import { TimelineMarkers } from './TimelineMarkers.tsx'
import { combatStageStyle, EffectCanvas } from './EffectCanvas.tsx'
import { categoryIcons } from './icons.ts'

const CombatControls = lazy(() => import('./CombatControls.tsx').then(module => ({ default:module.CombatControls })))
const Diagnostics = lazy(() => import('./Diagnostics.tsx'))
const effectOptions = library.map(item => <option value={item.id} key={item.id}>{item.name}</option>)

interface Props {
  entry: LibraryEntry
  effect?: Effect
  configure?: typeof configureCombatEffect
  error?: string
  favorite: boolean
  character: KnightId
  reducedMotion: boolean
  onClose: () => void
  onStudio: (draft: StudioDraft) => void
  onFavorite: () => void
  onSelect: (effect: LibraryEntry) => void
  onAdjacent: (offset: number) => void
}

const defaults = { combat:standardCombat, appearance:identityAppearance, paletteName:'original' as keyof typeof palettes | 'original',
  customPalette:undefined as Palette | undefined, seed:undefined as number | undefined, speed:1, loop:true, blendSeconds:.18 }

export function Inspector({ entry,effect,configure,error,favorite,character,reducedMotion,onClose,onFavorite,onSelect,onAdjacent,onStudio }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const [expanded,setExpanded] = useState(false)
  const [fullscreen,setFullscreen] = useState(false)
  const [playing,setPlaying] = useState<boolean | null>(null)
  const [restart,setRestart] = useState(0)
  const [finished,setFinished] = useState(false)
  const [zoom,setZoom] = useState(1)
  const [background,setBackground] = useState('Pixel Stage')
  const [glow,setGlow] = useState(false)
  const [showCharacter,setShowCharacter] = useState(true)
  const [debug,setDebug] = useState<Overlay[]>([])
  const [diagnostics,setDiagnostics] = useState(false)
  const history = useHistory({...defaults,combat:{...standardCombat,knight:character}})
  const { combat,appearance,paletteName,customPalette,seed,speed,loop,blendSeconds } = history.value
  const edit = <K extends keyof typeof defaults>(key: K,value: (typeof defaults)[K],group?: string) => history.change(current => ({...current,[key]:value}),group)
  const [blend,setBlend] = useState<{ id:string; from:StagedPose; duration:number }>()
  const studio = effect && 'program' in effect && !!effect.combat
  const [runtime] = useState(() => ({}))
  const previewCombat = useDeferredValue(combat)
  const configured = useMemo(() => effect && 'program' in effect && effect.combat ? configure?.(effect,previewCombat,runtime) : undefined,[effect,previewCombat,configure,runtime])
  const preview = configured?.effect ?? effect
  const frames = preview?.frames ?? entry.frames
  const fps = preview && 'program' in preview ? preview.fps ?? FPS : preview ? FPS : entry.fps
  const palette = customPalette ?? (paletteName === 'original' ? preview?.palette : palettes[paletteName])
  const readout = useRef<HTMLOutputElement>(null)
  const position = useRef(0)
  const scrubber = useRef<HTMLInputElement>(null)
  const seek = useRef<((frame: number) => void) | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const toggleButton = useRef<HTMLButtonElement>(null)
  const onFrame = useCallback((frame: number) => {
    const label = `Frame ${frame+1} of ${frames} · ${(frame/fps).toFixed(2)} s`
    position.current = frame
    if (scrubber.current) {
      scrubber.current.value = String(frame)
      scrubber.current.setAttribute('aria-valuetext',label)
    }
    if (readout.current) readout.current.value = label
  },[frames,fps])
  const onEnd = useCallback(() => { setFinished(true);setPlaying(false) },[])
  const isPlaying = playing ?? !reducedMotion
  const Icon = categoryIcons[entry.category]
  const seconds = configured?.scene?.duration ?? frames/fps
  const characters = !!studio || showCharacter && entry.characters
  const appearanceValue = appearance===identityAppearance ? undefined : appearance

  useLayoutEffect(() => {
    const node = dialog.current
    const opener = document.activeElement
    node?.showModal()
    closeButton.current?.focus()
    const sync = () => setFullscreen(document.fullscreenElement===panel.current)
    document.addEventListener('fullscreenchange',sync)
    return () => {
      document.removeEventListener('fullscreenchange',sync)
      node?.close()
      if (opener instanceof HTMLElement) opener.focus()
    }
  },[])

  async function toggleFullscreen() {
    const node = panel.current
    if (!node) return
    if (document.fullscreenElement===node) await document.exitFullscreen()
    else if (expanded) setExpanded(false)
    else try { await node.requestFullscreen() } catch { setExpanded(true) }
    toggleButton.current?.focus()
  }
  function rewind() { setRestart(count => count+1);setFinished(false) }
  function toggle() { if (finished) rewind();setPlaying(!isPlaying) }
  function seekTo(frame: number) { seek.current?.(frame);setFinished(false);setPlaying(false) }
  function select(next: LibraryEntry) { setFinished(false);setBlend(undefined);onSelect(next) }

  return <dialog className="inspector" ref={dialog} aria-labelledby="inspector-title" onCancel={event => {
    event.preventDefault()
    if (expanded) setExpanded(false)
    else onClose()
  }} onClick={event => { if (event.target===event.currentTarget) onClose() }} onKeyDown={event => {
    const key = editorShortcut(event.nativeEvent)
    if (key==='undo') history.undo()
    else if (key==='redo') history.redo()
    else if (key===' ') toggle()
    else if (key==='r') rewind()
    else if (key==='home') seekTo(0)
    else if (key==='end') seekTo(frames-1)
    else if (key==='arrowleft' || key==='arrowright') seekTo(position.current+(key==='arrowleft' ? -1 : 1)*(event.shiftKey ? 10 : 1))
    else if (key==='f') scrubber.current?.focus()
    else return
    event.preventDefault()
  }}>
    <div className="inspector-inner">
      <header className="inspector-header">
        <div><p className="eyebrow">EFFECT EDITOR</p><h2 id="inspector-title">{entry.name}</h2></div>
        <div className="flex gap-2">
          <button className="icon-button" aria-label={'Favorite '+entry.name} aria-pressed={favorite} onClick={onFavorite}><Heart size={19} fill={favorite ? 'currentColor' : 'none'} /></button>
          <button className="icon-button" ref={closeButton} aria-label="Close inspector" onClick={onClose}><X size={21} /></button>
        </div>
      </header>
      <div className="inspector-body">
        <div className="preview-panel min-w-0" ref={panel} data-expanded={expanded}>
          <div className="inspector-stage" data-combat={entry.characters || undefined} style={combatStageStyle(preview && 'program' in preview ? preview : entry,zoom)} data-ground={!studio || combat.ground} data-glow={glow} data-background={background} role="img" aria-label={entry.description}>
            <EffectCanvas effect={preview} fallback={entry} blend={blend?.id===entry.id ? blend : undefined} characters={characters} palette={palette} parameters={{ appearance:appearanceValue,seed:studio ? undefined : seed,debug }}
              shake={!reducedMotion && combat.shake!==0} ref={seek} onFrame={onFrame} playing={isPlaying} loop={loop} speed={speed} restart={restart} zoom={zoom} onEnd={onEnd} />
            <span className="inspector-res mono">{entry.size[0]} × {entry.size[1]} PX</span>
            {!preview && <span className="stage-status mono" role={error ? 'alert' : 'status'}>{error ? 'Preview could not load' : 'Preparing live preview…'}</span>}
          </div>
          <div className="timeline">
            <output className="mono timeline-readout" key={entry.id} ref={readout} aria-live="off" />
            <input ref={scrubber} className="frame-scrubber" type="range" min={0} max={frames-1} defaultValue={entry.poster} disabled={!preview} aria-label="Animation frame" onInput={event => seekTo(event.currentTarget.valueAsNumber)} />
            {configured?.scene && <TimelineMarkers markers={configured.scene.markers} frames={frames} fps={fps} onSeek={seekTo} />}
          </div>
          <div className="transport">
            <button className="primary-button" disabled={!preview} onClick={toggle}>{isPlaying ? <Pause size={15} /> : <Play size={15} />}{isPlaying ? 'Pause' : 'Play'}</button>
            <button className="icon-button" aria-label="Restart animation" onClick={rewind}><RotateCcw size={17} /></button>
            <button className="icon-button" aria-label="Previous frame" onClick={() => seekTo(position.current-1)}><StepBack size={16} /></button>
            <button className="icon-button" aria-label="Next frame" onClick={() => seekTo(position.current+1)}><StepForward size={16} /></button>
            <button className="secondary-button" aria-pressed={loop} onClick={() => edit('loop',!loop)}><Repeat2 size={17} /> Loop</button>
            <button className="icon-button fullscreen-button" ref={toggleButton} aria-label={fullscreen || expanded ? 'Exit fullscreen' : 'Fullscreen preview'} onClick={() => { void toggleFullscreen() }}>{fullscreen || expanded ? <Minimize size={17} /> : <Maximize size={17} />}</button>
          </div>
          {diagnostics && <Suspense><Diagnostics /></Suspense>}
        </div>
        <div className="inspector-settings">
          <label>Spell or effect <span className="select-wrap"><select value={entry.id} onChange={event => { const next=findEntry(event.target.value);if (next) select(next) }}>{effectOptions}</select><ChevronDown size={16} /></span></label>
          <div className="studio-actions"><button className="secondary-button" onClick={() => onAdjacent(-1)}>Previous effect</button><button className="secondary-button" onClick={() => onAdjacent(1)}>Next effect</button></div>
          {error && <p role="alert">{error} <button className="secondary-button" onClick={() => select(entry)}>Retry</button></p>}
          <dl className="details mono">
            <div><dt>Category</dt><dd className="card-tag" data-category={entry.category}><Icon size={13} /> {entry.category}</dd></div>
            <div><dt>Duration</dt><dd>{seconds.toFixed(2)} s</dd></div><div><dt>Frames</dt><dd>{frames}</dd></div><div><dt>Playback FPS</dt><dd>{fps*speed} fps</dd></div>
          </dl>
          <p className="inspector-description">{entry.description}</p>
          <div className="studio-actions"><button className="secondary-button" disabled={!history.canUndo} onClick={history.undo}>Undo</button><button className="secondary-button" disabled={!history.canRedo} onClick={history.redo}>Redo</button></div>
          {palette && <div className="swatches" aria-label="Effect color gradient">{palette.map((color,i) => <input type="color" key={i} value={color.slice(0,7)} aria-label={['Shadow','Secondary shadow','Secondary','Primary','Highlight','Emissive'][i]} onChange={event => edit('customPalette',palette.map((old,j) => i===j ? event.currentTarget.value : old) as unknown as Palette,'color-'+i)} />)}</div>}
          <label>Palette <span className="select-wrap"><select value={paletteName} onChange={event => { const name=event.currentTarget.value as typeof paletteName;history.change(current => ({ ...current,paletteName:name,customPalette:undefined })) }}><option value="original">Original</option>{Object.keys(palettes).map(name => <option value={name} key={name}>{name[0].toUpperCase()+name.slice(1)}</option>)}</select><ChevronDown size={16} /></span></label>
          <div className="settings-fields">
            <label>Speed <select value={speed} onChange={event => edit('speed',Number(event.currentTarget.value))}>{[.25,.5,1,1.5,2].map(value => <option key={value} value={value}>{value}×</option>)}</select></label>
            <label>Background <select value={background} onChange={event => setBackground(event.currentTarget.value)}>{['Pixel Stage','Grid','Dark','Light','Checkerboard','None'].map(value => <option key={value}>{value}</option>)}</select></label>
            <label>Zoom <select value={zoom} onChange={event => setZoom(Number(event.currentTarget.value))}>{[.75,1,1.25,1.5,2].map(value => <option key={value} value={value}>{Math.round(value*100)}%</option>)}</select></label>
          </div>
          {entry.characters && !studio && <label className="glow-field"><input type="checkbox" checked={showCharacter} onChange={event => setShowCharacter(event.currentTarget.checked)} /> Show character</label>}
          <label className="glow-field"><input type="checkbox" checked={glow} onChange={event => setGlow(event.currentTarget.checked)} /> Preview glow</label>
          {preview && <details className="inspector-group"><summary>Transform and appearance</summary><div className="settings-fields">
            {(Object.keys(appearanceParameters) as AppearanceKey[]).filter(key => key!=='light' || 'program' in preview).map(key => {
              const [name,min,max,step] = appearanceParameters[key]
              return <label key={key}>{name} <small>{appearance[key]}</small><input type="range" min={min} max={max} step={step} value={appearance[key]} onChange={event => edit('appearance',{...appearance,[key]:event.currentTarget.valueAsNumber},key)} /></label>
            })}
            {'program' in preview && !studio && <label>Seed<input className="number-field" type="number" min={0} max={4294967295} value={seed ?? ''} placeholder={String(preview.seed)} onChange={event => edit('seed',Number.isFinite(event.currentTarget.valueAsNumber) ? event.currentTarget.valueAsNumber>>>0 : undefined,'seed')} /></label>}
          </div><button className="secondary-button" onClick={() => edit('appearance',identityAppearance)}>Reset transform</button></details>}
          {studio && effect && 'program' in effect && <Suspense fallback={<p role="status">Preparing combat controls…</p>}><CombatControls value={combat} action={effect.combat} onChange={(next,group) => {
            if (next.animation!==combat.animation) {
              const from = configured?.scene?.currentPose()
              setBlend(from && !reducedMotion && blendSeconds>0 ? { id:entry.id,from,duration:blendSeconds } : undefined)
              rewind()
            }
            edit('combat',next,group)
          }} defaultSeed={effect.seed} blendSeconds={blendSeconds} onBlendChange={value => edit('blendSeconds',value,'blend')} /></Suspense>}
          {studio && <details className="inspector-group"><summary>Preview overlays</summary><div className="settings-fields">{overlays.map(item => <label className="glow-field" key={item}><input type="checkbox" checked={debug.includes(item)} onChange={event => setDebug(event.currentTarget.checked ? [...debug,item] : debug.filter(value => item!==value))} /> {item}</label>)}</div></details>}
          {effect && <button className="secondary-button" onClick={() => onStudio({effect:entry.id,combat:studio ? combat : undefined,palette,appearance:appearanceValue,characters,seed,speed,loop})}>Open in Studio</button>}
          {effect && <ExportControls effect={effect} presentation={{ characters,palette,appearance:appearanceValue,seed,combat:studio ? combat : undefined }} studio={!!studio} />}
          <details className="inspector-group"><summary>Shortcuts and diagnostics</summary><p className="inspector-description">Space plays, R restarts, arrows step, Shift + arrows skip, Home and End seek, F focuses the timeline, Ctrl or Cmd + Z undoes. Add Shift to redo.</p><label className="glow-field"><input type="checkbox" checked={diagnostics} onChange={event => setDiagnostics(event.currentTarget.checked)} /> Show diagnostics</label></details>
        </div>
      </div>
    </div>
  </dialog>
}
