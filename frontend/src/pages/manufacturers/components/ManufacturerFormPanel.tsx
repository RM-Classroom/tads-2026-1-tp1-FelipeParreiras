import { Save } from 'lucide-react'
import { Button } from '../../../shared/components'

type ManufacturerFormPanelProps = {
  className?: string
  country: string
  error: string
  isSubmitting: boolean
  name: string
  onCountryChange: (value: string) => void
  onNameChange: (value: string) => void
  onSubmit: () => void
  successMessage: string
  title?: string
}

export function ManufacturerFormPanel({
  className = '',
  country,
  error,
  isSubmitting,
  name,
  onCountryChange,
  onNameChange,
  onSubmit,
  successMessage,
  title = 'Novo fabricante',
}: ManufacturerFormPanelProps) {
  return (
    <aside className={`form-panel ${className}`}>
      <h2>{title}</h2>
      <label>
        Nome
        <input onChange={(event) => onNameChange(event.target.value)} placeholder="Ex.: Toyota" value={name} />
      </label>
      <label>
        Pais de origem
        <input onChange={(event) => onCountryChange(event.target.value)} placeholder="Ex.: Japao" value={country} />
      </label>
      {error && <span className="field-error">{error}</span>}
      {successMessage && <p className="form-success">{successMessage}</p>}
      <Button disabled={isSubmitting} icon={<Save size={16} />} onClick={onSubmit}>
        {isSubmitting ? 'Salvando...' : 'Salvar'}
      </Button>
    </aside>
  )
}
