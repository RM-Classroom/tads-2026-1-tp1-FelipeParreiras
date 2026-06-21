type StatusTone = 'success' | 'warning' | 'danger' | 'neutral'

type StatusBadgeProps = {
  children: string
  tone?: StatusTone
}

export function StatusBadge({ children, tone = 'neutral' }: StatusBadgeProps) {
  return <span className={`status status--${tone}`}>{children}</span>
}
