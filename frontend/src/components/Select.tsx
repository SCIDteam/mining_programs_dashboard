import type { UnitType, Option } from "../types";
import { Chevron } from "./Chevron";

interface SelectProps {
  label: string
  value: `${UnitType}:${string}`
  unitOptions: Record<UnitType, { label: string; options: Option[] }> | null
  onChange: (value: `${UnitType}:${string}`) => void
};

export function Select({label, value, unitOptions, onChange}: SelectProps) {
  if (unitOptions === null) {
    return (<div></div>)
  }
  return (
    <div>
      <label htmlFor="academic-unit" className="mb-1.5 block text-xs font-medium text-slate-600">
        {label}
      </label>
      <div className="relative">
        <select
          id="academic-unit"
          value={value}
          onChange={(event) => onChange(event.target.value as `${UnitType}:${string}`)}
          className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 pr-9 text-sm hover:border-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
        >
          {(Object.keys(unitOptions) as UnitType[]).map((type) => (
            <optgroup key={type} label={unitOptions[type].label}>
              {unitOptions[type].options.map((option) => (
                <option key={option.id} value={`${type}:${option.id}`}>
                  {option.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
          <Chevron />
        </span>
      </div>
    </div>
  )
}