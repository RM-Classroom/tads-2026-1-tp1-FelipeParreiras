export type Client = {
  id: number
  name: string
  cpf: string
  email: string
  phone?: string
  rentals: number
  sales: number
  rentalsTotal: number
  salesTotal: number
}

export type ClientFormData = {
  name: string
  cpf: string
  email: string
  phone: string
}

export type ClientFormErrors = Partial<Record<keyof ClientFormData, string>>
