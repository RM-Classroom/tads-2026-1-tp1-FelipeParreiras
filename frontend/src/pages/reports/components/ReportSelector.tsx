import { BarChart3 } from 'lucide-react'
import type { ReportOption } from '../models'

type ReportSelectorProps = {
  options: ReportOption[]
  selectedReport: ReportOption | null
  onSelect: (option: ReportOption) => void
}

export function ReportSelector({ onSelect, options, selectedReport }: ReportSelectorProps) {
  return (
    <section className="report-list">
      {options.map((option) => (
        <button
          className={`report-option ${selectedReport?.id === option.id ? 'is-active' : ''}`}
          key={option.id}
          onClick={() => onSelect(option)}
          type="button"
        >
          <BarChart3 aria-hidden="true" size={18} />
          <span>
            <strong>{option.title}</strong>
            <small>{option.description}</small>
          </span>
        </button>
      ))}
    </section>
  )
}
