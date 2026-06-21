import type { Vehicle, VehicleFilters, VehicleImage } from '../models'
import { apiRequest } from '../../../shared/services'

type VeiculoResponseDto = {
  veiculoId: number
  placa: string
  modelo: string
  anoFabricacao: number
  quilometragem: number
  precoVenda: number
  disponivelParaLocacao: boolean
  disponivelParaVenda: boolean
  fabricanteId: number
  fabricanteNome: string
  imagemPrincipalUrl?: string | null
  imagens: Array<{
    veiculoImagemId: number
    veiculoId: number
    nomeArquivo: string
    url: string
    contentType: string
    tamanhoBytes: number
    principal: boolean
    criadoEm: string
  }>
}

type VeiculoImagemResponseDto = VeiculoResponseDto['imagens'][number]

export async function getVehicles(filters?: VehicleFilters) {
  const vehicles = await apiRequest<VeiculoResponseDto[]>(`/api/Veiculos${buildVehiclesQuery(filters)}`)
  return vehicles.map(mapVehicle)
}

export async function createVehicle(data: {
  availableForRental: boolean
  availableForSale: boolean
  manufacturerId: number
  mileage: number
  model: string
  plate: string
  salePrice: number
  year: number
}) {
  const vehicle = await apiRequest<VeiculoResponseDto>('/api/Veiculos', {
    body: {
      anoFabricacao: data.year,
      disponivelParaLocacao: data.availableForRental,
      disponivelParaVenda: data.availableForSale,
      fabricanteId: data.manufacturerId,
      modelo: data.model,
      placa: data.plate,
      precoVenda: data.salePrice,
      quilometragem: data.mileage,
    },
    method: 'POST',
  })

  return mapVehicle(vehicle)
}

export async function updateVehicle(id: number, data: {
  availableForRental: boolean
  availableForSale: boolean
  manufacturerId: number
  mileage: number
  model: string
  plate: string
  salePrice: number
  year: number
}) {
  const vehicle = await apiRequest<VeiculoResponseDto>(`/api/Veiculos/${id}`, {
    body: {
      anoFabricacao: data.year,
      disponivelParaLocacao: data.availableForRental,
      disponivelParaVenda: data.availableForSale,
      fabricanteId: data.manufacturerId,
      modelo: data.model,
      placa: data.plate,
      precoVenda: data.salePrice,
      quilometragem: data.mileage,
    },
    method: 'PUT',
  })

  return mapVehicle(vehicle)
}

export async function getVehicleById(id: number) {
  const vehicle = await apiRequest<VeiculoResponseDto>(`/api/Veiculos/${id}`)
  return mapVehicle(vehicle)
}

export async function uploadVehicleImage(vehicleId: number, file: File, main = false): Promise<VehicleImage> {
  const formData = new FormData()
  formData.append('arquivo', file)
  formData.append('principal', String(main))

  const image = await apiRequest<VeiculoImagemResponseDto>(`/api/Veiculos/${vehicleId}/imagens`, {
    body: formData,
    method: 'POST',
  })

  return mapVehicleImage(image)
}

export async function deleteVehicleImage(vehicleId: number, imageId: number): Promise<void> {
  await apiRequest<void>(`/api/Veiculos/${vehicleId}/imagens/${imageId}`, {
    method: 'DELETE',
  })
}

function mapVehicle(vehicle: VeiculoResponseDto): Vehicle {
  const sold = !vehicle.disponivelParaVenda && !vehicle.disponivelParaLocacao
  const rented = !vehicle.disponivelParaLocacao && vehicle.disponivelParaVenda

  return {
    availableForRental: vehicle.disponivelParaLocacao,
    availableForSale: vehicle.disponivelParaVenda,
    id: vehicle.veiculoId,
    imageUrl: vehicle.imagemPrincipalUrl ?? undefined,
    images: vehicle.imagens.map(mapVehicleImage),
    manufacturerId: vehicle.fabricanteId,
    manufacturer: vehicle.fabricanteNome,
    mileage: vehicle.quilometragem,
    model: vehicle.modelo,
    plate: vehicle.placa,
    salePrice: vehicle.precoVenda,
    status: sold ? 'sold' : rented ? 'rented' : 'available',
    year: vehicle.anoFabricacao,
  }
}

function mapVehicleImage(image: VeiculoImagemResponseDto): VehicleImage {
  return {
    contentType: image.contentType,
    createdAt: image.criadoEm,
    fileName: image.nomeArquivo,
    id: image.veiculoImagemId,
    main: image.principal,
    sizeBytes: image.tamanhoBytes,
    url: image.url,
    vehicleId: image.veiculoId,
  }
}

function buildVehiclesQuery(filters?: VehicleFilters) {
  if (!filters) return ''

  const params = new URLSearchParams()
  appendParam(params, 'busca', filters.search)
  appendParam(params, 'fabricanteId', filters.manufacturerId)
  appendParam(params, 'status', filters.status)
  appendParam(params, 'disponivelParaLocacao', filters.rentalAvailability)
  appendParam(params, 'disponivelParaVenda', filters.saleAvailability)
  appendParam(params, 'anoMinimo', filters.minYear)
  appendParam(params, 'anoMaximo', filters.maxYear)
  appendParam(params, 'quilometragemMinima', filters.minMileage)
  appendParam(params, 'quilometragemMaxima', filters.maxMileage)
  appendParam(params, 'precoMinimo', filters.minPrice)
  appendParam(params, 'precoMaximo', filters.maxPrice)

  if (filters.withoutSale) {
    params.set('semVenda', 'true')
  }

  const query = params.toString()
  return query ? `?${query}` : ''
}

function appendParam(params: URLSearchParams, key: string, value: string) {
  const normalizedValue = value.trim()
  if (normalizedValue) {
    params.set(key, normalizedValue)
  }
}
