import type { DashboardMetric } from '../models'

type MetricGridProps = {
  metrics: DashboardMetric[]
}

export function MetricGrid({ metrics }: MetricGridProps) {
  return (
    <section className="metric-grid">
      {metrics.map((metric) => (
        <article className="metric-card" key={metric.label}>
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
          <p>{metric.hint}</p>
        </article>
      ))}
    </section>
  )
}
