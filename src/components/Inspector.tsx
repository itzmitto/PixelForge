import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronDown, Download, Heart, Maximize, Minimize, Pause, Play, Repeat2, RotateCcw, X } from 'lucide-react'
import { duration, effects, palettes } from '../effects/catalog.ts'
import type { Effect } from '../effects/catalog.ts'
import { FPS } from '../engine/pixels.ts'
import { renderSpriteSheet } from '../engine/sprite-export.ts'
import { combatStageStyle, EffectCanvas } from './EffectCanvas.tsx'
import { categoryIcons } from './icons.ts'

interface Props {
  effect: Effect
  favorite: boolean
  reducedMotion: boolean
  onClose: () => void
  onFavorite: () => void
  onSelect: (effect: Effect) => void
}

export function Inspector({ effect, favorite, reducedMotion, onClose, onFavorite, onSelect }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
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
          <div><p className="eyebrow">EFFECT EDITOR</p><h2 id="inspector-title">{effect.name}</h2></div>
          <div className="flex gap-2">
            <button className="icon-button" aria-label={'Favorite ' + effect.name} aria-pressed={favorite} onClick={onFavorite}><Heart size={19} fill={favorite ? 'currentColor' : 'none'} /></button>
            <button className="icon-button" ref={closeButton} aria-label="Close inspector" onClick={onClose}><X size={21} /></button>
          </div>
        </header>
        <EffectControls effect={effect} reducedMotion={reducedMotion} onSelect={onSelect} expanded={expanded} onExpand={setExpanded} />
      </div>
    </dialog>
  )
}

type ControlsProps = Pick<Props, 'effect' | 'reducedMotion' | 'onSelect'> & {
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
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')
  const scrubber = useRef<HTMLInputElement>(null)
  const seek = useRef<((frame: number) => void) | null>(null)
  const onFrame = useCallback((frame: number) => {
    const input = scrubber.current
    if (!input) return
    input.value = String(frame)
    input.setAttribute('aria-valuetext', `Frame ${frame + 1} of ${effect.frames}`)
  }, [effect.frames])
  const palette = paletteName === 'original' ? effect.palette : palettes[paletteName]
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

  async function exportSprites() {
    setExporting(true)
    setExportError('')
    try {
      const characters = showCharacter && canShowCharacter
      const blob = await renderSpriteSheet(effect, { characters, palette })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${effect.id}${characters ? '-characters' : ''}.png`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Sprite export failed')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="inspector-body">
      <div className="preview-panel min-w-0" ref={panel} data-expanded={expanded}>
        <div className="inspector-stage" data-combat={canShowCharacter || undefined} style={combatStageStyle(effect, zoom)} data-glow={glow} data-background={background} role="img" aria-label={effect.description}>
          <EffectCanvas key={effect.id} effect={effect} characters={showCharacter && canShowCharacter} palette={palette} shake={!reducedMotion} ref={seek} onFrame={onFrame} playing={isPlaying} loop={loop} speed={speed} restart={restart} zoom={zoom} onEnd={onEnd} />
          <span className="inspector-res mono">{effect.size[0]} × {effect.size[1]} PX</span>
        </div>
        <input ref={scrubber} className="frame-scrubber" type="range" min={0} max={effect.frames - 1} defaultValue={effect.poster} aria-label="Animation frame" onInput={event => { seek.current?.(event.currentTarget.valueAsNumber); setFinished(false) }} />
        <div className="transport">
          <button className="primary-button" onClick={() => { if (finished) rewind(); setPlaying(!isPlaying) }}>{isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}{isPlaying ? 'Pause' : 'Play'}</button>
          <button className="icon-button" aria-label="Restart animation" title="Restart animation" onClick={rewind}><RotateCcw size={17} /></button>
          <button className="secondary-button" aria-pressed={loop} onClick={() => setLoop(!loop)}><Repeat2 size={17} /> Loop</button>
          <button className="icon-button fullscreen-button" ref={toggleButton} aria-label={fullscreen || expanded ? 'Exit fullscreen' : 'Fullscreen preview'} title={fullscreen || expanded ? 'Exit fullscreen' : 'Fullscreen preview'} onClick={() => { void toggleFullscreen() }}>{fullscreen || expanded ? <Minimize size={17} /> : <Maximize size={17} />}</button>
        </div>
      </div>
      <div className="inspector-settings">
        <label>Effect <span className="select-wrap"><select value={effect.id} onChange={event => { const next = effects.find(item => item.id === event.target.value); if (next) { setFinished(false); setRestart(0); onSelect(next) } }}>{effects.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select><ChevronDown size={16} /></span></label>
        <dl className="details mono">
          <div><dt>Category</dt><dd className="card-tag" data-category={effect.category}><Icon size={13} /> {effect.category}</dd></div>
          <div><dt>Resolution</dt><dd>{effect.size[0]} × {effect.size[1]} px</dd></div>
          <div><dt>Duration</dt><dd>{duration(effect)}</dd></div>
          <div><dt>Frames</dt><dd>{effect.frames}</dd></div>
          <div><dt>Playback FPS</dt><dd>{FPS * speed} fps</dd></div>
        </dl>
        <p className="inspector-description">{effect.description}</p>
        <div className="swatches" aria-label="Effect palette">{palette.map(color => <span key={color} style={{ background: color }} title={color} />)}</div>
        <label>Palette <span className="select-wrap"><select value={paletteName} onChange={event => {
          const value = event.target.value
          if (value === 'original' || Object.hasOwn(palettes, value)) setPaletteName(value as keyof typeof palettes | 'original')
        }}><option value="original">Original</option>{Object.keys(palettes).map(name => <option value={name} key={name}>{name[0].toUpperCase() + name.slice(1)}</option>)}</select><ChevronDown size={16} /></span></label>
        <div className="settings-fields">
          <label>Speed <span className="select-wrap"><select value={speed} onChange={event => setSpeed(Number(event.target.value))}>{[0.25, 0.5, 1, 1.5, 2].map(value => <option key={value} value={value}>{value}×</option>)}</select><ChevronDown size={16} /></span></label>
          <label>Background <span className="select-wrap"><select value={background} onChange={event => setBackground(event.target.value)}>{['Pixel Stage', 'Grid', 'Dark', 'Light', 'Checkerboard'].map(value => <option key={value}>{value}</option>)}</select><ChevronDown size={16} /></span></label>
          <label>Zoom <span className="select-wrap"><select value={zoom} onChange={event => setZoom(Number(event.target.value))}>{[0.75, 1, 1.25, 1.5, 2].map(value => <option key={value} value={value}>{Math.round(value * 100)}%</option>)}</select><ChevronDown size={16} /></span></label>
        </div>
        {canShowCharacter && <label className="glow-field"><input type="checkbox" checked={showCharacter} onChange={event => setShowCharacter(event.target.checked)} /> Show character</label>}
        <label className="glow-field"><input type="checkbox" checked={glow} onChange={event => setGlow(event.target.checked)} /> Preview glow</label>
        <button className="secondary-button" disabled={exporting} onClick={() => { void exportSprites() }}><Download size={15} />{exporting ? 'Rendering sprites…' : 'Download sprite sheet'}</button>
        {exportError && <p role="alert">{exportError}</p>}
      </div>
    </div>
  )
}
