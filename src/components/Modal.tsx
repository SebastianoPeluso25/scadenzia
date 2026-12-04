import type { FormEvent, ReactNode } from 'react'

interface Props {
  title: string
  onClose: () => void
  onSubmit: (e: FormEvent) => void
  children: ReactNode
}

export function Modal({ title, onClose, onSubmit, children }: Props) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={onSubmit}>
        <header>
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Chiudi">✕</button>
        </header>
        {children}
      </form>
    </div>
  )
}
