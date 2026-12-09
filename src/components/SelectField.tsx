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
  return <label>{name}{range && <small>{Number(value.toFixed(2))}</small>}<input type={range ? 'range' : 'number'} className={range ? undefined : 'number-field'} min={min} max={max} step={step} value={value}
    onChange={event => { const n=event.currentTarget.valueAsNumber;if (Number.isFinite(n)) onChange(Math.max(min,Math.min(max,n))) }} /></label>
}

