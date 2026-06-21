import type { ReportOption, ReportRow } from '../models'
import { apiRequest } from '../../../shared/services'
import { formatCurrency, formatDate } from '../../../shared/utils'

export const reportOptions: ReportOption[] = [
  { id: 'vehiclesByManufacturer', title: 'Veiculos por fabricante', description: 'INNER JOIN entre veiculos e fabricantes', endpoint: '/api/Filtros/veiculos-por-fabricante' },
  { id: 'activeRentalsByClient', title: 'Alugueis ativos por cliente', description: 'INNER JOIN entre alugueis, clientes e veiculos', endpoint: '/api/Filtros/alugueis-ativos-por-cliente' },
  { id: 'availableVehicles', title: 'Veiculos disponiveis sem venda', description: 'LEFT JOIN entre veiculos, fabricantes e vendas', endpoint: '/api/Filtros/veiculos-disponiveis-sem-venda' },
  { id: 'clientTransactions', title: 'Resumo por cliente', description: 'LEFT JOIN entre clientes, alugueis e vendas', endpoint: '/api/Filtros/clientes-resumo-transacoes' },
  { id: 'revenueByManufacturer', title: 'Faturamento por fabricante', description: 'LEFT JOIN entre fabricantes, veiculos e vendas', endpoint: '/api/Filtros/faturamento-por-fabricante' },
]

export async function getReportRows(option: ReportOption): Promise<ReportRow[]> {
  const rows = await apiRequest<Record<string, unknown>[]>(option.endpoint)

  return rows.map((row) => mapReportRow(option.id, row))
}

function mapReportRow(kind: ReportOption['id'], row: Record<string, unknown>): ReportRow {
  switch (kind) {
    case 'vehiclesByManufacturer':
      return {
        amount: formatCurrency(Number(row.precoVenda ?? 0)),
        detail: `${row.modelo} - ${row.placa} (${row.anoFabricacao})`,
        label: String(row.fabricanteNome ?? '-'),
        status: 'Veiculo',
      }
    case 'activeRentalsByClient':
      return {
        amount: formatCurrency(Number(row.valorTotal ?? 0)),
        detail: `${row.modelo} - ${row.placa} | ${formatDate(String(row.dataRetirada))}`,
        label: String(row.clienteNome ?? '-'),
        status: 'Ativo',
      }
    case 'availableVehicles':
      return {
        amount: formatCurrency(Number(row.precoVenda ?? 0)),
        detail: `${row.modelo} - ${row.placa}`,
        label: String(row.fabricanteNome ?? '-'),
        status: 'Disponivel',
      }
    case 'clientTransactions':
      return {
        amount: formatCurrency(Number(row.totalGastoAlugueis ?? 0) + Number(row.totalGastoVendas ?? 0)),
        detail: `${row.quantidadeAlugueis} alugueis / ${row.quantidadeVendas} vendas`,
        label: String(row.nome ?? '-'),
        status: Number(row.quantidadeAlugueis ?? 0) + Number(row.quantidadeVendas ?? 0) > 0 ? 'Com historico' : 'Sem movimentacao',
      }
    case 'revenueByManufacturer':
      return {
        amount: formatCurrency(Number(row.faturamentoTotal ?? 0)),
        detail: `${row.quantidadeVeiculos} veiculos / ${row.quantidadeVendas} vendas`,
        label: String(row.fabricanteNome ?? '-'),
        status: Number(row.quantidadeVendas ?? 0) > 0 ? 'Com vendas' : 'Sem vendas',
      }
  }
}
