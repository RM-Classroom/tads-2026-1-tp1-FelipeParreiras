import { RotateCcw, Search } from 'lucide-react'
import { Button } from '../../../shared/components'
import type { Manufacturer } from '../../manufacturers/models'
import type { VehicleFilters as VehicleFiltersModel } from '../models'

type VehicleFiltersProps = {
  filters: VehicleFiltersModel
  manufacturers: Manufacturer[]
  onChange: <Field extends keyof VehicleFiltersModel>(field: Field, value: VehicleFiltersModel[Field]) => void
  onClear: () => void
}

export function VehicleFilters({
  filters,
  manufacturers,
  onChange,
  onClear,
}: VehicleFiltersProps) {
  return (
    <section className="filters-bar filters-bar--vehicles" aria-label="Filtros de veiculos">
      <label className="input-control input-control--search vehicle-filter-search">
        <Search aria-hidden="true" size={17} />
        <input
          onChange={(event) => onChange('search', event.target.value)}
          placeholder="Buscar por modelo, fabricante ou placa"
          type="search"
          value={filters.search}
        />
      </label>
      <select aria-label="Filtrar fabricante" onChange={(event) => onChange('manufacturerId', event.target.value)} value={filters.manufacturerId}>
        <option value="">Todos fabricantes</option>
        {manufacturers.map((manufacturer) => <option key={manufacturer.id} value={manufacturer.id}>{manufacturer.name}</option>)}
      </select>
      <select aria-label="Filtrar status" onChange={(event) => onChange('status', event.target.value as VehicleFiltersModel['status'])} value={filters.status}>
        <option value="">Todos status</option>
        <option value="available">Disponivel</option>
        <option value="rented">Alugado</option>
        <option value="sold">Vendido</option>
      </select>
      <select
        aria-label="Filtrar disponibilidade para locacao"
        onChange={(event) => onChange('rentalAvailability', event.target.value as VehicleFiltersModel['rentalAvailability'])}
        value={filters.rentalAvailability}
      >
        <option value="">Locacao: todos</option>
        <option value="true">Disponivel para locacao</option>
        <option value="false">Indisponivel para locacao</option>
      </select>
      <select
        aria-label="Filtrar disponibilidade para venda"
        onChange={(event) => onChange('saleAvailability', event.target.value as VehicleFiltersModel['saleAvailability'])}
        value={filters.saleAvailability}
      >
        <option value="">Venda: todos</option>
        <option value="true">Disponivel para venda</option>
        <option value="false">Indisponivel para venda</option>
      </select>
      <label className="filter-field">
        Ano inicial
        <input onChange={(event) => onChange('minYear', event.target.value)} placeholder="1950" type="number" value={filters.minYear} />
      </label>
      <label className="filter-field">
        Ano final
        <input onChange={(event) => onChange('maxYear', event.target.value)} placeholder="2027" type="number" value={filters.maxYear} />
      </label>
      <label className="filter-field">
        KM minimo
        <input onChange={(event) => onChange('minMileage', event.target.value)} placeholder="0" type="number" value={filters.minMileage} />
      </label>
      <label className="filter-field">
        KM maximo
        <input onChange={(event) => onChange('maxMileage', event.target.value)} placeholder="100000" type="number" value={filters.maxMileage} />
      </label>
      <label className="filter-field">
        Preco minimo
        <input onChange={(event) => onChange('minPrice', event.target.value)} placeholder="0" type="number" value={filters.minPrice} />
      </label>
      <label className="filter-field">
        Preco maximo
        <input onChange={(event) => onChange('maxPrice', event.target.value)} placeholder="150000" type="number" value={filters.maxPrice} />
      </label>
      <label className="filter-check">
        <input
          checked={filters.withoutSale}
          onChange={(event) => onChange('withoutSale', event.target.checked)}
          type="checkbox"
        />
        Sem venda registrada
      </label>
      <Button icon={<RotateCcw size={16} />} onClick={onClear} variant="secondary">
        Limpar filtros
      </Button>
    </section>
  )
}
