import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

interface Props {
  name: string
  value: string | number
  options: readonly (readonly [string | number,string])[]
  onChange: (value: string) => void
}

export function SelectField({ name,value,options,onChange }: Props) {
  return <label>{name}<span className="select-wrap">
    <select value={value} onChange={event=>onChange(event.target.value)}>{options.map(([id,text])=>
      <option value={id} key={id}>{text}</option>)}</select><ChevronDown size={16} />
  </span></label>
}

export function NumberField({ name,value,min,max,step=1,onChange,range=false }: {
  name:string; value:number; min:number; max:number; step?:number; onChange:(value:number)=>void; range?:boolean
}) {
  const [draft,setDraft] = useState<string>()
  function commit(input: number) {
    if (!Number.isFinite(input)) return
    const next = Math.max(min,Math.min(max,step===1 ? Math.round(input) : input))
    if (next!==value) onChange(next)
  }
  return <label>{name}{range && <small>{Number(value.toFixed(2))}</small>}<input type={range ? 'range' : 'number'} className={range ? undefined : 'number-field'} min={min} max={max} step={step} value={draft ?? value}
    onBlur={event => { if (!range) { commit(event.currentTarget.valueAsNumber);setDraft(undefined) } }}
    onKeyDown={event => { if (!range && event.key==='Enter') event.currentTarget.blur() }}
    onChange={event => {
      if (range) commit(event.currentTarget.valueAsNumber)
      else setDraft(event.currentTarget.value)
    }} /></label>
}
