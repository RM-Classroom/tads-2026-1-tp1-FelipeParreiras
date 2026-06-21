import { DataTable, StatusBadge } from '../../../shared/components'
import type { DataTableColumn } from '../../../shared/components'
import type { ReportRow } from '../models'

const columns: DataTableColumn<ReportRow>[] = [
  { key: 'label', header: 'Nome' },
  { key: 'detail', header: 'Detalhe' },
  { key: 'amount', header: 'Valor' },
  {
    key: 'status',
    header: 'Status',
    render: (row) => (
      <StatusBadge tone={row.status === 'Sem vendas' ? 'neutral' : 'success'}>{row.status}</StatusBadge>
    ),
  },
]

type ReportTableProps = {
  rows: ReportRow[]
}

export function ReportTable({ rows }: ReportTableProps) {
  return <DataTable columns={columns} data={rows} />
}
