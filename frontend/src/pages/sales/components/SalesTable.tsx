import { Pencil, Trash2 } from 'lucide-react'
import { DataTable } from '../../../shared/components'
import type { DataTableColumn } from '../../../shared/components'
import { formatCurrency, formatDate } from '../../../shared/utils'
import type { Sale } from '../models'

type SalesTableProps = {
  deletingId: number | null
  onDelete: (sale: Sale) => void
  onEdit: (sale: Sale) => void
  sales: Sale[]
}

export function SalesTable({ deletingId, onDelete, onEdit, sales }: SalesTableProps) {
  const columns: DataTableColumn<Sale>[] = [
    { key: 'client', header: 'Cliente' },
    { key: 'vehicle', header: 'Veiculo', render: (sale) => `${sale.vehicle} (${sale.plate})` },
    { key: 'saleDate', header: 'Data', render: (sale) => formatDate(sale.saleDate) },
    { key: 'amount', header: 'Valor', render: (sale) => formatCurrency(sale.amount) },
    { key: 'paymentMethod', header: 'Pagamento' },
    {
      key: 'actions',
      header: 'Acoes',
      render: (sale) => (
        <div className="table-actions">
          <button className="icon-action icon-action--secondary" onClick={() => onEdit(sale)} type="button"><Pencil size={15} /></button>
          <button className="icon-action icon-action--danger" disabled={deletingId === sale.id} onClick={() => onDelete(sale)} type="button"><Trash2 size={15} /></button>
        </div>
      ),
    },
  ]

  return <DataTable columns={columns} data={sales} />
}
