import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, Heart, Maximize, Minimize, Pause, Play, Repeat2, RotateCcw, StepBack, StepForward, X } from 'lucide-react'
import { duration, palettes } from '../effects/taxonomy.ts'
import { findEntry, library, loadEffect } from '../effects/library.ts'
import type { LibraryEntry } from '../effects/library.ts'
import type { Effect } from '../effects/catalog.ts'
import { FPS } from '../engine/pixels.ts'
import type { Palette } from '../engine/pixels.ts'
import type { StagedPose } from '../engine/combat/choreography.ts'
import { standardCombat } from '../engine/combat/settings.ts'
import { configureCombatEffect } from '../effects/repertoire/effect.ts'
import { CombatControls } from './CombatControls.tsx'
import { ExportControls } from './ExportControls.tsx'
import { TimelineMarkers } from './TimelineMarkers.tsx'
import { combatStageStyle, EffectCanvas } from './EffectCanvas.tsx'
import { categoryIcons } from './icons.ts'

const effectOptions=library.map(item=><option value={item.id} key={item.id}>{item.name}</option>)

interface Props {
  entry: LibraryEntry
  favorite: boolean
  reducedMotion: boolean
  onClose: () => void
  onFavorite: () => void
  onSelect: (effect: LibraryEntry) => void
}

export function Inspector({ entry, favorite, reducedMotion, onClose, onFavorite, onSelect }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const [loaded,setLoaded] = useState<{entry:LibraryEntry; effect?:Effect; error?:string}>()
  useEffect(()=>{
    let current=true
    void loadEffect(entry).then(effect=>{ if(current)setLoaded({entry,effect}) },error=>{
      if(current)setLoaded({entry,error:error instanceof Error?error.message:'Unable to load effect'})
    })
    return ()=>{current=false}
  },[entry])
  const effect=loaded?.entry===entry?loaded.effect:undefined
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const node = dialog.current
    const opener = document.activeElement
    node?.showModal()
    closeButton.current?.focus()
    return () => {
      node?.close()
      if (opener instanceof HTMLElement) opener.focus()
    }
  }, [])

  return (
    <dialog className="inspector" ref={dialog} aria-labelledby="inspector-title" onCancel={event => {
      event.preventDefault()
      if (expanded) setExpanded(false)
      else onClose()
    }} onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <div className="inspector-inner">
        <header className="inspector-header">
          <div><p className="eyebrow">EFFECT EDITOR</p><h2 id="inspector-title">{entry.name}</h2></div>
          <div className="flex gap-2">
            <button className="icon-button" aria-label={'Favorite ' + entry.name} aria-pressed={favorite} onClick={onFavorite}><Heart size={19} fill={favorite ? 'currentColor' : 'none'} /></button>
            <button className="icon-button" ref={closeButton} aria-label="Close inspector" onClick={onClose}><X size={21} /></button>
          </div>
        </header>
        {effect ? <EffectControls key={effect.id} effect={effect} reducedMotion={reducedMotion} onSelect={onSelect} expanded={expanded} onExpand={setExpanded} />
          : loaded?.entry===entry && loaded.error ? <p role="alert">{loaded.error}</p> : <p role="status">Loading {entry.name}…</p>}
      </div>
    </dialog>
  )
}

type ControlsProps = Pick<Props, 'reducedMotion' | 'onSelect'> & {
  effect:Effect
  expanded: boolean
  onExpand: (value: boolean) => void
}

function EffectControls({ effect, reducedMotion, onSelect, expanded, onExpand }: ControlsProps) {
  const [playing, setPlaying] = useState<boolean | null>(null)
  const [restart, setRestart] = useState(0)
  const [finished, setFinished] = useState(false)
  const [loop, setLoop] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [background, setBackground] = useState('Pixel Stage')
  const [glow, setGlow] = useState(false)
  const [showCharacter, setShowCharacter] = useState(true)
  const canShowCharacter = 'program' in effect && effect.characters
  const [paletteName, setPaletteName] = useState<keyof typeof palettes | 'original'>('original')
  const [customPalette, setCustomPalette] = useState<Palette>()
  const [combat, setCombat] = useState(standardCombat)
  const [blendSeconds,setBlendSeconds] = useState(.18)
  const [blend,setBlend] = useState<{from:StagedPose;duration:number}>()
  const studio = 'program' in effect && !!effect.combat
  const configured = useMemo(() => 'program' in effect && effect.combat ? configureCombatEffect(effect,combat) : undefined, [effect,combat])
  const preview = configured?.effect ?? effect
  const previewFPS = 'program' in preview ? preview.fps ?? FPS : FPS
  const readout = useRef<HTMLOutputElement>(null)
  const position = useRef(preview.poster)
  const scrubber = useRef<HTMLInputElement>(null)
  const seek = useRef<((frame: number) => void) | null>(null)
  const onFrame = useCallback((frame: number) => {
    const label = `Frame ${frame + 1} of ${preview.frames} · ${(frame/previewFPS).toFixed(2)} s`
    position.current = frame
    const input = scrubber.current
    if (input) {
      input.value = String(frame)
      input.setAttribute('aria-valuetext',label)
    }
    if (readout.current) readout.current.value = label
  }, [preview.frames,previewFPS])
  const palette = customPalette ?? (paletteName === 'original' ? preview.palette : palettes[paletteName])
  const [fullscreen, setFullscreen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const toggleButton = useRef<HTMLButtonElement>(null)
  const onEnd = useCallback(() => { setFinished(true); setPlaying(false) }, [])
  const isPlaying = playing ?? !reducedMotion
  const Icon = categoryIcons[effect.category]

  useEffect(() => {
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === panel.current)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  async function toggleFullscreen() {
    const node = panel.current
    if (!node) return
    if (document.fullscreenElement === node) {
      await document.exitFullscreen()
    } else if (expanded) {
      onExpand(false)
    } else {
      try {
        await node.requestFullscreen()
      } catch {
        onExpand(true)
      }
    }
    toggleButton.current?.focus()
  }

  function rewind() {
    setRestart(count => count + 1)
    setFinished(false)
  }

  function seekTo(frame: number) {
    seek.current?.(Math.min(preview.frames-1,Math.max(0,frame)))
    setFinished(false)
    setPlaying(false)
  }

  return (
    <div className="inspector-body">
      <div className="preview-panel min-w-0" ref={panel} data-expanded={expanded}>
        <div className="inspector-stage" data-combat={canShowCharacter || undefined} style={combatStageStyle(preview, zoom)} data-ground={!studio || combat.ground} data-glow={glow} data-background={background} role="img" aria-label={effect.description}>
          <EffectCanvas key={effect.id} effect={preview} blend={blend} characters={studio || showCharacter && canShowCharacter} palette={palette} shake={!reducedMotion} ref={seek} onFrame={onFrame} playing={isPlaying} loop={loop} speed={speed} restart={restart} zoom={zoom} onEnd={onEnd} />
          <span className="inspector-res mono">{effect.size[0]} × {effect.size[1]} PX</span>
        </div>
        <div className="timeline">
          <output className="mono timeline-readout" ref={readout} aria-live="off" />
          <input ref={scrubber} className="frame-scrubber" type="range" min={0} max={preview.frames - 1} defaultValue={preview.poster} aria-label="Animation frame" onInput={event => seekTo(event.currentTarget.valueAsNumber)} />
          {configured?.scene && <TimelineMarkers markers={configured.scene.markers} frames={preview.frames} fps={previewFPS} onSeek={seekTo} />}
        </div>
        <div className="transport">
          <button className="primary-button" onClick={() => { if (finished) rewind(); setPlaying(!isPlaying) }}>{isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}{isPlaying ? 'Pause' : 'Play'}</button>
          <button className="icon-button" aria-label="Restart animation" title="Restart animation" onClick={rewind}><RotateCcw size={17} /></button>
          <button className="icon-button" aria-label="Previous frame" title="Previous frame" onClick={()=>seekTo(position.current-1)}><StepBack size={16} /></button>
          <button className="icon-button" aria-label="Next frame" title="Next frame" onClick={()=>seekTo(position.current+1)}><StepForward size={16} /></button>
          <button className="secondary-button" aria-pressed={loop} onClick={() => setLoop(!loop)}><Repeat2 size={17} /> Loop</button>
          <button className="icon-button fullscreen-button" ref={toggleButton} aria-label={fullscreen || expanded ? 'Exit fullscreen' : 'Fullscreen preview'} title={fullscreen || expanded ? 'Exit fullscreen' : 'Fullscreen preview'} onClick={() => { void toggleFullscreen() }}>{fullscreen || expanded ? <Minimize size={17} /> : <Maximize size={17} />}</button>
        </div>
      </div>
      <div className="inspector-settings">
        <label>Spell or effect <span className="select-wrap"><select value={effect.id} onChange={event => { const next = findEntry(event.target.value); if (next) { setFinished(false); setRestart(0); onSelect(next) } }}>{effectOptions}</select><ChevronDown size={16} /></span></label>
        <dl className="details mono">
          <div><dt>Category</dt><dd className="card-tag" data-category={effect.category}><Icon size={13} /> {effect.category}</dd></div>
          <div><dt>Resolution</dt><dd>{effect.size[0]} × {effect.size[1]} px</dd></div>
          <div><dt>Duration</dt><dd>{configured?.scene ? `${configured.scene.duration.toFixed(2)} s` : duration(effect)}</dd></div>
          <div><dt>Frames</dt><dd>{preview.frames}</dd></div>
          <div><dt>Playback FPS</dt><dd>{previewFPS * speed} fps</dd></div>
        </dl>
        <p className="inspector-description">{effect.description}</p>
        <div className="swatches" aria-label="Effect palette">{palette.map((color,i) => <input type="color" key={i} value={color.slice(0,7)}
          aria-label={`Palette color ${i+1}`} title={color} onChange={event=>setCustomPalette(palette.map((old,j)=>j===i ? event.target.value : old) as unknown as Palette)} />)}</div>
        <label>Palette <span className="select-wrap"><select value={paletteName} onChange={event => {
          const value = event.target.value
          if (value === 'original' || Object.hasOwn(palettes, value)) {
            setPaletteName(value as keyof typeof palettes | 'original')
            setCustomPalette(undefined)
          }
        }}><option value="original">Original</option>{Object.keys(palettes).map(name => <option value={name} key={name}>{name[0].toUpperCase() + name.slice(1)}</option>)}</select><ChevronDown size={16} /></span></label>
        <div className="settings-fields">
          <label>Speed <span className="select-wrap"><select value={speed} onChange={event => setSpeed(Number(event.target.value))}>{[0.25, 0.5, 1, 1.5, 2].map(value => <option key={value} value={value}>{value}×</option>)}</select><ChevronDown size={16} /></span></label>
          <label>Background <span className="select-wrap"><select value={background} onChange={event => setBackground(event.target.value)}>{['Pixel Stage', 'Grid', 'Dark', 'Light', 'Checkerboard', 'None'].map(value => <option key={value}>{value}</option>)}</select><ChevronDown size={16} /></span></label>
          <label>Zoom <span className="select-wrap"><select value={zoom} onChange={event => setZoom(Number(event.target.value))}>{[0.75, 1, 1.25, 1.5, 2].map(value => <option key={value} value={value}>{Math.round(value * 100)}%</option>)}</select><ChevronDown size={16} /></span></label>
        </div>
        {canShowCharacter && !studio && <label className="glow-field"><input type="checkbox" checked={showCharacter} onChange={event => setShowCharacter(event.target.checked)} /> Show character</label>}
        <label className="glow-field"><input type="checkbox" checked={glow} onChange={event => setGlow(event.target.checked)} /> Preview glow</label>
        {studio && <CombatControls value={combat} onChange={next => {
          if (next.animation !== combat.animation) {
            const from=configured?.scene?.currentPose()
            setBlend(from && !reducedMotion && blendSeconds>0 ? { from,duration:blendSeconds } : undefined)
            rewind()
          }
          setCombat(next)
        }} defaultSeed={'program' in effect ? effect.seed : 0} blendSeconds={blendSeconds} onBlendChange={setBlendSeconds} />}
        <ExportControls effect={effect} presentation={{ characters: studio || showCharacter && canShowCharacter,palette,combat:studio ? combat : undefined }} studio={studio} />
      </div>
    </div>
  )
}
