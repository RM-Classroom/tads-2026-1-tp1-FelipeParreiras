import { Save } from 'lucide-react'
import { Button } from '../../../shared/components'
import type { Client } from '../../clients/models'
import type { Vehicle } from '../../vehicles/models'

type RentalFormPanelProps = {
  className?: string
  clients: Client[]
  error: string
  formData: {
    clientId: string
    dailyValue: string
    expectedReturnDate: string
    finalMileage?: string
    initialMileage: string
    pickupDate: string
    returnDate?: string
    vehicleId: string
  }
  isSubmitting: boolean
  onChange: (field: keyof RentalFormPanelProps['formData'], value: string) => void
  onSubmit: () => void
  selectedVehicleLabel?: string
  successMessage: string
  title?: string
  vehicles: Vehicle[]
}

export function RentalFormPanel({ className = '', clients, error, formData, isSubmitting, onChange, onSubmit, selectedVehicleLabel, successMessage, title = 'Registrar aluguel', vehicles }: RentalFormPanelProps) {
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
          <option value="">Disponiveis para locacao</option>
          {formData.vehicleId && selectedVehicleLabel && !selectedVehicleIsListed && (
            <option value={formData.vehicleId}>{selectedVehicleLabel}</option>
          )}
          {vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.model} - {vehicle.plate}</option>)}
        </select>
      </label>
      <div className="form-row">
        <label>Retirada<input onChange={(event) => onChange('pickupDate', event.target.value)} type="date" value={formData.pickupDate} /></label>
        <label>Prev. devolucao<input onChange={(event) => onChange('expectedReturnDate', event.target.value)} type="date" value={formData.expectedReturnDate} /></label>
      </div>
      <div className="form-row">
        <label>KM inicial<input onChange={(event) => onChange('initialMileage', event.target.value)} placeholder="0" type="number" value={formData.initialMileage} /></label>
        <label>Diaria<input onChange={(event) => onChange('dailyValue', event.target.value)} placeholder="R$ 0,00" type="number" value={formData.dailyValue} /></label>
      </div>
      <div className="form-row">
        <label>Devolucao<input onChange={(event) => onChange('returnDate', event.target.value)} type="date" value={formData.returnDate ?? ''} /></label>
        <label>KM final<input onChange={(event) => onChange('finalMileage', event.target.value)} placeholder="Opcional" type="number" value={formData.finalMileage ?? ''} /></label>
      </div>
      {error && <span className="field-error">{error}</span>}
      {successMessage && <p className="form-success">{successMessage}</p>}
      <Button disabled={isSubmitting} icon={<Save size={16} />} onClick={onSubmit}>
        {isSubmitting ? 'Salvando...' : title === 'Registrar aluguel' ? 'Confirmar retirada' : 'Salvar aluguel'}
      </Button>
    </aside>
  )
}
