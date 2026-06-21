import { Save } from 'lucide-react'
import { Button } from '../../../shared/components'
import type { Client } from '../../clients/models'
import type { Vehicle } from '../../vehicles/models'

type SaleFormPanelProps = {
  className?: string
  clients: Client[]
  error: string
  formData: {
    amount: string
    clientId: string
    paymentMethod: string
    saleDate: string
    vehicleId: string
  }
  isSubmitting: boolean
  selectedVehicleLabel?: string
  onChange: (field: keyof SaleFormPanelProps['formData'], value: string) => void
  onSubmit: () => void
  successMessage: string
  title?: string
  vehicles: Vehicle[]
}

export function SaleFormPanel({ className = '', clients, error, formData, isSubmitting, onChange, onSubmit, selectedVehicleLabel, successMessage, title = 'Registrar venda', vehicles }: SaleFormPanelProps) {
  const selectedVehicleIsListed = vehicles.some((vehicle) => String(vehicle.id) === formData.vehicleId)

  return (
    <aside className={`form-panel ${className}`}>
      <h2>{title}</h2>
      <label>
        Cliente
        <select onChange={(event) => onChange('clientId', event.target.value)} value={formData.clientId}>
          <option value="">Selecione</option>
          {clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
        </select>
      </label>
      <label>
        Veiculo
        <select onChange={(event) => onChange('vehicleId', event.target.value)} value={formData.vehicleId}>
          <option value="">Disponiveis para venda</option>
          {formData.vehicleId && selectedVehicleLabel && !selectedVehicleIsListed && (
            <option value={formData.vehicleId}>{selectedVehicleLabel}</option>
          )}
          {vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.model} - {vehicle.plate}</option>)}
        </select>
      </label>
      <div className="form-row">
        <label>Valor<input onChange={(event) => onChange('amount', event.target.value)} placeholder="R$ 0,00" type="number" value={formData.amount} /></label>
        <label>Data<input onChange={(event) => onChange('saleDate', event.target.value)} type="date" value={formData.saleDate} /></label>
      </div>
      <label>Forma de pagamento<input onChange={(event) => onChange('paymentMethod', event.target.value)} placeholder="Pix, credito, financiamento..." value={formData.paymentMethod} /></label>
      <p className="helper-text">A API bloqueia venda quando o veiculo possui aluguel ativo ou venda registrada.</p>
      {error && <span className="field-error">{error}</span>}
      {successMessage && <p className="form-success">{successMessage}</p>}
      <Button disabled={isSubmitting} icon={<Save size={16} />} onClick={onSubmit}>
        {isSubmitting ? 'Salvando...' : 'Registrar venda'}
      </Button>
    </aside>
  )
}
