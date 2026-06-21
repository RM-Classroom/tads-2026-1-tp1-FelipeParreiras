import { X } from 'lucide-react'
import type { ReactNode } from 'react'

type ModalProps = {
  children: ReactNode
  className?: string
  isOpen: boolean
  onClose: () => void
  title: string
}

export function Modal({ children, className = '', isOpen, onClose, title }: ModalProps) {
  if (!isOpen) {
    return null
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section aria-modal="true" className={`modal-panel ${className}`} role="dialog">
        <header className="modal-header">
          <h2>{title}</h2>
          <button aria-label="Fechar modal" className="modal-close" onClick={onClose} type="button">
            <X aria-hidden="true" size={20} />
          </button>
        </header>
        <div className="modal-body">{children}</div>
      </section>
    </div>
  )
}
