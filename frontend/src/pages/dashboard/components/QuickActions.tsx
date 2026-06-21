import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { QuickAction } from '../models'

type QuickActionsProps = {
  actions: QuickAction[]
}

export function QuickActions({ actions }: QuickActionsProps) {
  return (
    <section className="quick-actions">
      {actions.map((action) => (
        <Link className="quick-action" key={action.href} to={action.href}>
          <div>
            <h2>{action.title}</h2>
            <p>{action.description}</p>
          </div>
          <ArrowRight aria-hidden="true" size={18} />
        </Link>
      ))}
    </section>
  )
}
