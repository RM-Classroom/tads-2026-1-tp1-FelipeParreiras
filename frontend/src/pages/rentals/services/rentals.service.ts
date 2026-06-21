import type { Rental } from '../models'
import { apiRequest } from '../../../shared/services'

export async function getRentals(): Promise<Rental[]> {
  const rentals = await apiRequest<Array<{
    aluguelId: number
    dataRetirada: string
    dataPrevistaDevolucao: string
    dataDevolucao?: string | null
    valorDiaria: number
    valorTotal: number
    clienteId: number
    clienteNome: string
    veiculoId: number
    veiculoDescricao: string
    quilometragemInicial: number
    quilometragemFinal?: number | null
  }>>('/api/Alugueis')

  return rentals.map((rental) => {
    const [vehicle, plate = ''] = rental.veiculoDescricao.split(' - ')

    return {
      client: rental.clienteNome,
      clientId: rental.clienteId,
      dailyValue: rental.valorDiaria,
      expectedReturnDate: rental.dataPrevistaDevolucao,
      finalMileage: rental.quilometragemFinal ?? undefined,
      id: rental.aluguelId,
      initialMileage: rental.quilometragemInicial,
      pickupDate: rental.dataRetirada,
      plate,
      returnDate: rental.dataDevolucao ?? undefined,
      totalValue: rental.valorTotal,
      vehicleId: rental.veiculoId,
      vehicle,
    }
  })
}

export async function createRental(data: {
  clientId: number
  dailyValue: number
  expectedReturnDate: string
  finalMileage?: number
  initialMileage: number
  pickupDate: string
  returnDate?: string
  vehicleId: number
}): Promise<Rental> {
  const rental = await apiRequest<{
    aluguelId: number
    dataRetirada: string
    dataPrevistaDevolucao: string
    dataDevolucao?: string | null
    valorDiaria: number
    valorTotal: number
    clienteId: number
    clienteNome: string
    veiculoId: number
    veiculoDescricao: string
    quilometragemInicial: number
    quilometragemFinal?: number | null
  }>('/api/Alugueis', {
    body: {
      clienteId: data.clientId,
      dataDevolucao: data.returnDate || null,
      dataPrevistaDevolucao: data.expectedReturnDate,
      dataRetirada: data.pickupDate,
      quilometragemFinal: data.finalMileage ?? null,
      quilometragemInicial: data.initialMileage,
      valorDiaria: data.dailyValue,
      veiculoId: data.vehicleId,
    },
    method: 'POST',
  })

  const [vehicle, plate = ''] = rental.veiculoDescricao.split(' - ')

  return {
    client: rental.clienteNome,
    clientId: rental.clienteId,
    dailyValue: rental.valorDiaria,
    expectedReturnDate: rental.dataPrevistaDevolucao,
    finalMileage: rental.quilometragemFinal ?? undefined,
    id: rental.aluguelId,
    initialMileage: rental.quilometragemInicial,
    pickupDate: rental.dataRetirada,
    plate,
    returnDate: rental.dataDevolucao ?? undefined,
    totalValue: rental.valorTotal,
    vehicleId: rental.veiculoId,
    vehicle,
  }
}

export async function updateRental(id: number, data: {
  clientId: number
  dailyValue: number
  expectedReturnDate: string
  finalMileage?: number
  initialMileage: number
  pickupDate: string
  returnDate?: string
  vehicleId: number
}): Promise<Rental> {
  const rental = await apiRequest<{
    aluguelId: number
    dataRetirada: string
    dataPrevistaDevolucao: string
    dataDevolucao?: string | null
    valorDiaria: number
    valorTotal: number
    clienteId: number
    clienteNome: string
    veiculoId: number
    veiculoDescricao: string
    quilometragemInicial: number
    quilometragemFinal?: number | null
  }>(`/api/Alugueis/${id}`, {
    body: {
      clienteId: data.clientId,
      dataDevolucao: data.returnDate || null,
      dataPrevistaDevolucao: data.expectedReturnDate,
      dataRetirada: data.pickupDate,
      quilometragemFinal: data.finalMileage ?? null,
      quilometragemInicial: data.initialMileage,
      valorDiaria: data.dailyValue,
      veiculoId: data.vehicleId,
    },
    method: 'PUT',
  })

  const [vehicle, plate = ''] = rental.veiculoDescricao.split(' - ')

  return {
    client: rental.clienteNome,
    clientId: rental.clienteId,
    dailyValue: rental.valorDiaria,
    expectedReturnDate: rental.dataPrevistaDevolucao,
    finalMileage: rental.quilometragemFinal ?? undefined,
    id: rental.aluguelId,
    initialMileage: rental.quilometragemInicial,
    pickupDate: rental.dataRetirada,
    plate,
    returnDate: rental.dataDevolucao ?? undefined,
    totalValue: rental.valorTotal,
    vehicle,
    vehicleId: rental.veiculoId,
  }
}

export async function deleteRental(id: number): Promise<void> {
  await apiRequest<void>(`/api/Alugueis/${id}`, { method: 'DELETE' })
}
