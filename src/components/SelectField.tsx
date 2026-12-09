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
