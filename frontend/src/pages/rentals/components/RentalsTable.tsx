import { Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { DataTable, StatusBadge } from '../../../shared/components'
import type { DataTableColumn } from '../../../shared/components'
import { formatCurrency, formatDate } from '../../../shared/utils'
import type { Rental } from '../models'

type RentalsTableProps = {
  deletingId: number | null
  onDelete: (rental: Rental) => void
  onEdit: (rental: Rental) => void
  onReturn: (rental: Rental) => void
  rentals: Rental[]
}

export function RentalsTable({ deletingId, onDelete, onEdit, onReturn, rentals }: RentalsTableProps) {
  const columns: DataTableColumn<Rental>[] = [
    { key: 'client', header: 'Cliente' },
    { key: 'vehicle', header: 'Veiculo', render: (rental) => `${rental.vehicle} (${rental.plate})` },
    { key: 'pickupDate', header: 'Retirada', render: (rental) => formatDate(rental.pickupDate) },
    { key: 'expectedReturnDate', header: 'Prev. devolucao', render: (rental) => formatDate(rental.expectedReturnDate) },
    { key: 'totalValue', header: 'Total', render: (rental) => formatCurrency(rental.totalValue) },
    {
      key: 'status',
      header: 'Status',
      render: (rental) =>
        rental.returnDate ? <StatusBadge tone="success">Devolvido</StatusBadge> : <StatusBadge tone="warning">Ativo</StatusBadge>,
    },
    {
      key: 'actions',
      header: 'Acoes',
      render: (rental) => (
        <div className="table-actions">
          <button className="icon-action icon-action--secondary" onClick={() => onEdit(rental)} type="button"><Pencil size={15} /></button>
          {!rental.returnDate && (
            <button className="icon-action icon-action--secondary" onClick={() => onReturn(rental)} title="Registrar devolucao" type="button"><RotateCcw size={15} /></button>
          )}
          <button className="icon-action icon-action--danger" disabled={deletingId === rental.id} onClick={() => onDelete(rental)} type="button"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ]

  return <DataTable columns={columns} data={rentals} />
}
