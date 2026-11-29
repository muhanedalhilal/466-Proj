import React from 'react'

// ── Toast notification (auto-dismiss) ────────────────────────────────────────
export function Toast({ message, type = 'success', onClose }) {
  React.useEffect(() => {
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div className={`toast toast--${type}`}>
      <span>{message}</span>
      <button className="toast-close" onClick={onClose}>×</button>
    </div>
  )
}

// ── Page header ───────────────────────────────────────────────────────────────
export function PageHeader({ title, badge, readOnly, children }) {
  return (
    <div className="page-header">
      <div className="page-header-left">
        <h2 className="page-title">{title}</h2>
        {badge !== undefined && (
          <span className="count-badge">{badge}</span>
        )}
        {readOnly && (
          <span className="readonly-badge">Read-Only</span>
        )}
      </div>
      <div className="page-header-right">{children}</div>
    </div>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ title, children, className = '' }) {
  return (
    <div className={`card ${className}`}>
      {title && <div className="card-header">{title}</div>}
      <div className="card-body">{children}</div>
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
export function EmptyState({ icon = '📭', message }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <p>{message}</p>
    </div>
  )
}

// ── Read-only report notice ───────────────────────────────────────────────────
export function ReportNotice({ children }) {
  return (
    <div className="report-notice">
      ℹ️ {children}
    </div>
  )
}

// ── Button ────────────────────────────────────────────────────────────────────
export function Button({ variant = 'primary', size = 'md', onClick, children, type = 'button', disabled = false }) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`btn btn--${variant} btn--${size}`}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

// ── Form field ────────────────────────────────────────────────────────────────
export function FormField({ label, required, children }) {
  return (
    <div className="form-field">
      <label className="form-label">
        {label}
        {required && <span className="required-mark"> *</span>}
      </label>
      {children}
    </div>
  )
}
