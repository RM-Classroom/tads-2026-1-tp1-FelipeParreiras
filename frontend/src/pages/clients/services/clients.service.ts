import type { Client } from '../models'
import { apiRequest } from '../../../shared/services'
import { formatCpf, formatPhone } from '../utils'

type ClienteResponseDto = {
  clienteId: number
  nome: string
  cpf: string
  email: string
  telefone?: string | null
}

type ClienteRequestDto = {
  nome: string
  cpf: string
  email: string
  telefone?: string | null
}

type ClienteResumoTransacoesDto = {
  clienteId: number
  quantidadeAlugueis: number
  quantidadeVendas: number
  totalGastoAlugueis: number
  totalGastoVendas: number
}

export async function getClients(): Promise<Client[]> {
  const [clients, summary] = await Promise.all([
    apiRequest<ClienteResponseDto[]>('/api/Clientes'),
    apiRequest<ClienteResumoTransacoesDto[]>('/api/Filtros/clientes-resumo-transacoes'),
  ])

  return clients.map((client) => {
    const clientSummary = summary.find((item) => item.clienteId === client.clienteId)

    return toClient(client, clientSummary)
  })
}

export async function createClient(data: ClienteRequestDto): Promise<Client> {
  const client = await apiRequest<ClienteResponseDto>('/api/Clientes', {
    body: data,
    method: 'POST',
  })

  return toClient(client)
}

export async function updateClient(id: number, data: ClienteRequestDto, current?: Client): Promise<Client> {
  const client = await apiRequest<ClienteResponseDto>(`/api/Clientes/${id}`, {
    body: data,
    method: 'PUT',
  })

  return toClient(client, undefined, current)
}

export async function deleteClient(id: number): Promise<void> {
  await apiRequest<void>(`/api/Clientes/${id}`, {
    method: 'DELETE',
  })
}

function toClient(client: ClienteResponseDto, summary?: ClienteResumoTransacoesDto, current?: Client): Client {
  return {
    cpf: formatCpf(client.cpf),
    email: client.email,
    id: client.clienteId,
    name: client.nome,
    phone: client.telefone ? formatPhone(client.telefone) : undefined,
    rentals: summary?.quantidadeAlugueis ?? current?.rentals ?? 0,
    rentalsTotal: summary?.totalGastoAlugueis ?? current?.rentalsTotal ?? 0,
    sales: summary?.quantidadeVendas ?? current?.sales ?? 0,
    salesTotal: summary?.totalGastoVendas ?? current?.salesTotal ?? 0,
  }
}
