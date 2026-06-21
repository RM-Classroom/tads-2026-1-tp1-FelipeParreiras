import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../shared/layouts'
import { ClientsPage } from '../pages/clients'
import { DashboardPage } from '../pages/dashboard'
import { ManufacturersPage } from '../pages/manufacturers'
import { RentalsPage } from '../pages/rentals'
import { ReportsPage } from '../pages/reports'
import { SalesPage } from '../pages/sales'
import { VehiclesPage } from '../pages/vehicles'

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="clientes" element={<ClientsPage />} />
        <Route path="veiculos" element={<VehiclesPage />} />
        <Route path="fabricantes" element={<ManufacturersPage />} />
        <Route path="alugueis" element={<RentalsPage />} />
        <Route path="vendas" element={<SalesPage />} />
        <Route path="relatorios" element={<ReportsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
