import { Save, X } from 'lucide-react'
import { Button } from '../../../shared/components'
import type { ClientFormData, ClientFormErrors } from '../models'

type ClientFormPanelProps = {
  className?: string
  editingClientId: number | null
  errorMessage?: string
  errors: ClientFormErrors
  formData: ClientFormData
  isSubmitting: boolean
  onCancel: () => void
  onChange: (field: keyof ClientFormData, value: string) => void
  onSubmit: () => void
  successMessage: string
}

export function ClientFormPanel({
  className = '',
  editingClientId,
  errorMessage = '',
  errors,
  formData,
  isSubmitting,
  onCancel,
  onChange,
  onSubmit,
  successMessage,
}: ClientFormPanelProps) {
  const isEditing = editingClientId !== null

  return (
    <aside className={`form-panel ${className}`}>
      <h2>{isEditing ? 'Editar cliente' : 'Novo cliente'}</h2>
      <label>
        Nome
        <input
          aria-invalid={Boolean(errors.name)}
          onChange={(event) => onChange('name', event.target.value)}
          placeholder="Nome completo"
          value={formData.name}
        />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </label>
      <label>
        CPF
        <input
          aria-invalid={Boolean(errors.cpf)}
          inputMode="numeric"
          onChange={(event) => onChange('cpf', event.target.value)}
          placeholder="000.000.000-00"
          value={formData.cpf}
        />
        {errors.cpf && <span className="field-error">{errors.cpf}</span>}
      </label>
      <label>
        Email
        <input
          aria-invalid={Boolean(errors.email)}
          onChange={(event) => onChange('email', event.target.value)}
          placeholder="cliente@email.com"
          type="email"
          value={formData.email}
        />
        {errors.email && <span className="field-error">{errors.email}</span>}
      </label>
      <label>
        Telefone
        <input
          aria-invalid={Boolean(errors.phone)}
          inputMode="numeric"
          onChange={(event) => onChange('phone', event.target.value)}
          placeholder="(00) 00000-0000"
          value={formData.phone}
        />
        {errors.phone && <span className="field-error">{errors.phone}</span>}
      </label>
      {errorMessage && <p className="form-error form-error--inline">{errorMessage}</p>}
      {successMessage && <p className="form-success">{successMessage}</p>}
      <div className="form-actions">
        {isEditing && (
          <Button disabled={isSubmitting} icon={<X size={16} />} onClick={onCancel} variant="secondary">
            Cancelar
          </Button>
        )}
        <Button disabled={isSubmitting} icon={<Save size={16} />} onClick={onSubmit}>
          {isSubmitting ? 'Salvando...' : isEditing ? 'Atualizar' : 'Salvar'}
        </Button>
      </div>
    </aside>
  )
}
