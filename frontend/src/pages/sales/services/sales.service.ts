import type { Sale } from '../models'
import { apiRequest } from '../../../shared/services'

export async function getSales(): Promise<Sale[]> {
  const sales = await apiRequest<Array<{
    vendaId: number
    dataVenda: string
    valorVenda: number
    formaPagamento: string
    clienteId: number
    clienteNome: string
    veiculoId: number
    veiculoDescricao: string
  }>>('/api/Vendas')

  return sales.map(mapSale)
}

export async function createSale(data: {
  amount: number
  clientId: number
  paymentMethod: string
  saleDate: string
  vehicleId: number
}): Promise<Sale> {
  const sale = await apiRequest<{
    vendaId: number
    dataVenda: string
    valorVenda: number
    formaPagamento: string
    clienteId: number
    clienteNome: string
    veiculoId: number
    veiculoDescricao: string
  }>('/api/Vendas', {
    body: {
      clienteId: data.clientId,
      dataVenda: data.saleDate,
      formaPagamento: data.paymentMethod,
      valorVenda: data.amount,
      veiculoId: data.vehicleId,
    },
    method: 'POST',
  })

  return mapSale(sale)
}

export async function updateSale(id: number, data: {
  amount: number
  clientId: number
  paymentMethod: string
  saleDate: string
  vehicleId: number
}): Promise<Sale> {
  const sale = await apiRequest<{
    vendaId: number
    dataVenda: string
    valorVenda: number
    formaPagamento: string
    clienteId: number
    clienteNome: string
    veiculoId: number
    veiculoDescricao: string
  }>(`/api/Vendas/${id}`, {
    body: {
      clienteId: data.clientId,
      dataVenda: data.saleDate,
      formaPagamento: data.paymentMethod,
      valorVenda: data.amount,
      veiculoId: data.vehicleId,
    },
    method: 'PUT',
  })

  return mapSale(sale)
}

export async function deleteSale(id: number): Promise<void> {
  await apiRequest<void>(`/api/Vendas/${id}`, { method: 'DELETE' })
}

function mapSale(sale: {
  vendaId: number
  dataVenda: string
  valorVenda: number
  formaPagamento: string
  clienteId: number
  clienteNome: string
  veiculoId: number
  veiculoDescricao: string
}): Sale {
  const [vehicle, plate = ''] = sale.veiculoDescricao.split(' - ')

  return {
    amount: sale.valorVenda,
    client: sale.clienteNome,
    clientId: sale.clienteId,
    id: sale.vendaId,
    paymentMethod: sale.formaPagamento,
    plate,
    saleDate: sale.dataVenda,
    vehicleId: sale.veiculoId,
    vehicle,
  }
}
