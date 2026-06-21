import { Pencil, Trash2 } from 'lucide-react'
import { DataTable } from '../../../shared/components'
import type { DataTableColumn } from '../../../shared/components'
import { formatCurrency } from '../../../shared/utils'
import type { Client } from '../models'

type ClientsTableProps = {
  clients: Client[]
  deletingClientId: number | null
  onDelete: (client: Client) => void
  onEdit: (client: Client) => void
}

export function ClientsTable({ clients, deletingClientId, onDelete, onEdit }: ClientsTableProps) {
  const columns: DataTableColumn<Client>[] = [
    { key: 'name', header: 'Nome' },
    { key: 'cpf', header: 'CPF' },
    { key: 'email', header: 'Email' },
    { key: 'phone', header: 'Telefone', render: (client) => client.phone ?? '-' },
    {
      key: 'history',
      header: 'Historico',
      render: (client) => (
        <span className="clients-table__history">
          {client.rentals} alugueis
          <span>{client.sales} vendas</span>
        </span>
      ),
    },
    {
      key: 'total',
      header: 'Total movimentado',
      render: (client) => formatCurrency(client.rentalsTotal + client.salesTotal),
    },
    {
      key: 'actions',
      header: 'Acoes',
      render: (client) => {
        const hasTransactions = client.rentals > 0 || client.sales > 0

        return (
          <div className="table-actions">
            <button
              aria-label={`Editar ${client.name}`}
              className="icon-action icon-action--secondary"
              onClick={() => onEdit(client)}
              title="Editar cliente"
              type="button"
            >
              <Pencil aria-hidden="true" size={16} />
            </button>
            <button
              aria-label={`Remover ${client.name}`}
              className="icon-action icon-action--danger"
              disabled={deletingClientId === client.id || hasTransactions}
              onClick={() => onDelete(client)}
              title={hasTransactions ? 'Cliente possui alugueis ou vendas vinculados' : 'Remover cliente'}
              type="button"
            >
              <Trash2 aria-hidden="true" size={16} />
            </button>
          </div>
        )
      },
    },
  ]

  return (
    <div className="clients-table">
      <DataTable columns={columns} data={clients} />
    </div>
  )
}
