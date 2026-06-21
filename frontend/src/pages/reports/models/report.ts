export type ReportKind =
  | 'vehiclesByManufacturer'
  | 'activeRentalsByClient'
  | 'availableVehicles'
  | 'clientTransactions'
  | 'revenueByManufacturer'

export type ReportOption = {
  id: ReportKind
  title: string
  description: string
  endpoint: string
}

export type ReportRow = {
  label: string
  detail: string
  amount: string
  status: string
}
