import { Chevron } from './Chevron'
import type { Option } from '../types'

interface MultiSelectProps {
  label: string
  selected: string[]
  degreeOptions: Option[]
  open: boolean
  onOpen: () => void
  onChange: (value: string) => void
}

export function MultiSelect({
  label,
  selected,
  degreeOptions,
  open,
  onOpen,
  onChange,
}: MultiSelectProps) {

  const validSelected = selected.filter((id) =>
    degreeOptions.some((option) => option.id === id)
  );
    
  return (
    <div className="relative">
      <label className="mb-1.5 block text-xs font-medium text-slate-600">{label}</label>
      <button
        type="button"
        onClick={onOpen}
        aria-expanded={open}
        className="flex h-10 w-full min-w-[190px] items-center justify-between gap-3 rounded-md border border-slate-300 bg-white px-3 text-left text-sm hover:border-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600"
      >
        <span className={validSelected.length ? 'text-slate-900' : 'text-slate-500'}>
          {validSelected.length === 0 ? 'Select values' : `${validSelected.length} selected`}
        </span>
        <Chevron />
      </button>

      {open && (
        <div className="absolute z-20 mt-1 w-full min-w-[210px] rounded-md border border-slate-200 bg-white p-1 shadow-lg">
          {degreeOptions.map((option) => {
            const checked = selected.includes(option.id)
            return (
              <label key={option.id} className="flex cursor-pointer items-center gap-2.5 rounded px-2.5 py-2 text-sm hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onChange(option.id)}
                  className="size-4 rounded border-slate-300 accent-blue-600"
                />
                <span className="size-2 rounded-full" style={{ backgroundColor: option.color }} />
                <span>{option.label}</span>
              </label>
            )
          })}
        </div>
      )}
    </div>
  )
}