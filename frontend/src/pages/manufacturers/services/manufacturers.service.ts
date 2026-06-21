import type { Manufacturer } from '../models'
import { apiRequest } from '../../../shared/services'

export async function getManufacturers(): Promise<Manufacturer[]> {
  const [manufacturers, revenue] = await Promise.all([
    apiRequest<Array<{ fabricanteId: number; nome: string; paisOrigem?: string | null }>>('/api/Fabricantes'),
    apiRequest<Array<{ fabricanteId: number; quantidadeVeiculos: number }>>('/api/Filtros/faturamento-por-fabricante'),
  ])

  return manufacturers.map((manufacturer) => ({
    country: manufacturer.paisOrigem ?? '-',
    id: manufacturer.fabricanteId,
    name: manufacturer.nome,
    vehicleCount: revenue.find((item) => item.fabricanteId === manufacturer.fabricanteId)?.quantidadeVeiculos ?? 0,
  }))
}

export async function createManufacturer(data: { name: string; country?: string }): Promise<Manufacturer> {
  const manufacturer = await apiRequest<{ fabricanteId: number; nome: string; paisOrigem?: string | null }>('/api/Fabricantes', {
    body: {
      nome: data.name,
      paisOrigem: data.country || null,
    },
    method: 'POST',
  })

  return {
    country: manufacturer.paisOrigem ?? '-',
    id: manufacturer.fabricanteId,
    name: manufacturer.nome,
    vehicleCount: 0,
  }
}

export async function updateManufacturer(id: number, data: { name: string; country?: string }, current?: Manufacturer): Promise<Manufacturer> {
  const manufacturer = await apiRequest<{ fabricanteId: number; nome: string; paisOrigem?: string | null }>(`/api/Fabricantes/${id}`, {
    body: {
      nome: data.name,
      paisOrigem: data.country || null,
    },
    method: 'PUT',
  })

  return {
    country: manufacturer.paisOrigem ?? '-',
    id: manufacturer.fabricanteId,
    name: manufacturer.nome,
    vehicleCount: current?.vehicleCount ?? 0,
  }
}

export async function deleteManufacturer(id: number): Promise<void> {
  await apiRequest<void>(`/api/Fabricantes/${id}`, {
    method: 'DELETE',
  })
}
