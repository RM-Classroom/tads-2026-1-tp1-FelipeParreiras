import { Pencil, Trash2 } from 'lucide-react'
import { DataTable } from '../../../shared/components'
import type { DataTableColumn } from '../../../shared/components'
import type { Manufacturer } from '../models'

type ManufacturersTableProps = {
  deletingId: number | null
  manufacturers: Manufacturer[]
  onDelete: (manufacturer: Manufacturer) => void
  onEdit: (manufacturer: Manufacturer) => void
}

export function ManufacturersTable({ deletingId, manufacturers, onDelete, onEdit }: ManufacturersTableProps) {
  const columns: DataTableColumn<Manufacturer>[] = [
    { key: 'name', header: 'Nome' },
    { key: 'country', header: 'Pais de origem' },
    { key: 'vehicleCount', header: 'Veiculos' },
    {
      key: 'actions',
      header: 'Acoes',
      render: (manufacturer) => (
        <div className="table-actions">
          <button aria-label="Editar fabricante" className="icon-action icon-action--secondary" onClick={() => onEdit(manufacturer)} type="button">
            <Pencil aria-hidden="true" size={15} />
          </button>
          <button
            aria-label="Remover fabricante"
            className="icon-action icon-action--danger"
            disabled={deletingId === manufacturer.id || manufacturer.vehicleCount > 0}
            onClick={() => onDelete(manufacturer)}
            title={manufacturer.vehicleCount > 0 ? 'Fabricante possui veiculos vinculados' : 'Remover fabricante'}
            type="button"
          >
            <Trash2 aria-hidden="true" size={15} />
          </button>
        </div>
      ),
    },
  ]

  return <DataTable columns={columns} data={manufacturers} />
}
