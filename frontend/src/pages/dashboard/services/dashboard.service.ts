import type { DashboardMetric, QuickAction } from '../models'
import { getRentals } from '../../rentals/services'
import { getSales } from '../../sales/services'
import { getVehicles } from '../../vehicles/services'

export async function getDashboardMetrics(): Promise<DashboardMetric[]> {
  const [vehicles, rentals, sales] = await Promise.all([
    getVehicles(),
    getRentals(),
    getSales(),
  ])

  return [
    { label: 'Veiculos', value: String(vehicles.length), hint: 'Frota cadastrada' },
    { label: 'Para locacao', value: String(vehicles.filter((vehicle) => vehicle.availableForRental).length), hint: 'Disponiveis hoje' },
    { label: 'Alugueis ativos', value: String(rentals.filter((rental) => !rental.returnDate).length), hint: 'Aguardando devolucao' },
    { label: 'Vendas', value: String(sales.length), hint: 'Registradas' },
  ]
}

export const quickActions: QuickAction[] = [
  { title: 'Clientes', description: 'Cadastrar e consultar clientes', href: '/clientes' },
  { title: 'Veiculos', description: 'Gerenciar frota e disponibilidade', href: '/veiculos' },
  { title: 'Fabricantes', description: 'Organizar marcas dos veiculos', href: '/fabricantes' },
]
