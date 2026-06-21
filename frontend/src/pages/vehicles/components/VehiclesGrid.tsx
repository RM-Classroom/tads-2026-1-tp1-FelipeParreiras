import type { Vehicle } from '../models'
import { VehicleCard } from './VehicleCard'

type VehiclesGridProps = {
  onEdit: (vehicle: Vehicle) => void
  vehicles: Vehicle[]
}

export function VehiclesGrid({ onEdit, vehicles }: VehiclesGridProps) {
  return (
    <section className="vehicles-grid">
      {vehicles.map((vehicle) => (
        <VehicleCard key={vehicle.id} onEdit={onEdit} vehicle={vehicle} />
      ))}
    </section>
  )
}
