import { CarFront, Pencil } from 'lucide-react'
import { Button, StatusBadge } from '../../../shared/components'
import { formatCurrency } from '../../../shared/utils'
import type { Vehicle } from '../models'

const statusMap = {
  available: { label: 'Disponivel', tone: 'success' },
  rented: { label: 'Alugado', tone: 'warning' },
  sold: { label: 'Vendido', tone: 'danger' },
} as const

type VehicleCardProps = {
  onEdit: (vehicle: Vehicle) => void
  vehicle: Vehicle
}

export function VehicleCard({ onEdit, vehicle }: VehicleCardProps) {
  const status = statusMap[vehicle.status]

  return (
    <article className="vehicle-card">
      <div className="vehicle-card__media">
        {vehicle.imageUrl ? (
          <img src={vehicle.imageUrl} alt={vehicle.model} />
        ) : (
          <CarFront aria-hidden="true" size={56} />
        )}
      </div>
      <div className="vehicle-card__body">
        <div className="vehicle-card__title">
          <div>
            <h3>{vehicle.model}</h3>
            <p>{vehicle.manufacturer} - {vehicle.year}</p>
          </div>
          <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
        </div>
        <dl className="vehicle-card__meta">
          <div>
            <dt>Placa</dt>
            <dd>{vehicle.plate}</dd>
          </div>
          <div>
            <dt>KM</dt>
            <dd>{vehicle.mileage.toLocaleString('pt-BR')}</dd>
          </div>
          <div>
            <dt>Venda</dt>
            <dd>{formatCurrency(vehicle.salePrice)}</dd>
          </div>
        </dl>
        <Button icon={<Pencil size={16} />} onClick={() => onEdit(vehicle)} variant="secondary">Editar</Button>
      </div>
    </article>
  )
}
