export type Rental = {
  id: number
  clientId: number
  client: string
  vehicleId: number
  vehicle: string
  plate: string
  pickupDate: string
  expectedReturnDate: string
  returnDate?: string
  initialMileage: number
  finalMileage?: number
  dailyValue: number
  totalValue: number
}
