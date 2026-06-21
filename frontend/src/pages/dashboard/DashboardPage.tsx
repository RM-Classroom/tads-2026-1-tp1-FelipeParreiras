import { AvailableVehiclesCarousel, HeroPanel, MetricGrid, QuickActions } from './components'
import { useDashboard } from './hooks'

export function DashboardPage() {
  const { availableVehicles, metrics, quickActions } = useDashboard()

  return (
    <div className="page-stack">
      <HeroPanel />
      <AvailableVehiclesCarousel vehicles={availableVehicles} />
      <MetricGrid metrics={metrics} />
      <QuickActions actions={quickActions} />
    </div>
  )
}
