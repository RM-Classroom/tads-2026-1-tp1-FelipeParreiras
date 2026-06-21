export type VehicleAvailability = 'available' | 'rented' | 'sold'

export type VehicleImage = {
  id: number
  vehicleId: number
  fileName: string
  url: string
  contentType: string
  sizeBytes: number
  main: boolean
  createdAt: string
}

export type Vehicle = {
  id: number
  plate: string
  model: string
  manufacturerId: number
  manufacturer: string
  year: number
  mileage: number
  salePrice: number
  availableForRental: boolean
  availableForSale: boolean
  imageUrl?: string
  images: VehicleImage[]
  status: VehicleAvailability
}

export type VehicleFormData = {
  availableForRental: boolean
  availableForSale: boolean
  manufacturerId: string
  mileage: string
  model: string
  plate: string
  salePrice: string
  year: string
}

export type VehicleFilters = {
  manufacturerId: string
  maxMileage: string
  maxPrice: string
  maxYear: string
  minMileage: string
  minPrice: string
  minYear: string
  rentalAvailability: '' | 'true' | 'false'
  saleAvailability: '' | 'true' | 'false'
  search: string
  status: VehicleAvailability | ''
  withoutSale: boolean
}
