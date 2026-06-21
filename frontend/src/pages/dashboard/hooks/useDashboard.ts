import { useEffect, useState } from 'react'
import type { Vehicle } from '../../vehicles/models'
import { getVehicles } from '../../vehicles/services'
import type { DashboardMetric, QuickAction } from '../models'
import { getDashboardMetrics, quickActions as dashboardQuickActions } from '../services'

export function useDashboard() {
  const [availableVehicles, setAvailableVehicles] = useState<Vehicle[]>([])
  const [metrics, setMetrics] = useState<DashboardMetric[]>([])
  const [quickActions] = useState<QuickAction[]>(dashboardQuickActions)

  useEffect(() => {
    getDashboardMetrics().then(setMetrics)
    getVehicles().then((vehicles) => {
      setAvailableVehicles(vehicles.filter((vehicle) => vehicle.status === 'available'))
    })
  }, [])

  return { availableVehicles, metrics, quickActions }
}
