import type { Notice } from '../lib/types'

interface Props {
  notice: Notice
  onOpen: () => void
  onClose: () => void
}

/** Avviso mostrato nel browser, dove non c'è la notifica di sistema dell'app desktop. */
export function NoticeToast({ notice, onOpen, onClose }: Props) {
  return (
    <div className="win-toast" role="status" onClick={onOpen}>
      <div className="win-toast-head">
        <img className="brand-logo mini" src="./favicon.png" alt="" /> Scadenziario Bollette <span className="spacer" />
        <button
          className="icon-btn"
          aria-label="Chiudi"
          onClick={(e) => {
            e.stopPropagation()
            onClose()
          }}
        >
          ✕
        </button>
      </div>
      <div className="win-toast-title">{notice.titolo}</div>
      {notice.righe.map((line, i) => (
        <div key={i} className="win-toast-line">{line}</div>
      ))}
      {!!notice.altre && <div className="win-toast-line">…e altre {notice.altre}</div>}
    </div>
  )
}
