import { Loader2, Star, AlertCircle, Search } from 'lucide-react'

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ className = '' }) {
  return <Loader2 className={`animate-spin text-purple-600 ${className}`} size={20} />
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <Spinner className="w-8 h-8" />
        <p className="text-purple-400 text-sm font-body">Loading...</p>
      </div>
    </div>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4">{icon}</div>
      <h3 className="font-display font-semibold text-purple-900 text-lg mb-1">{title}</h3>
      <p className="text-purple-400 text-sm mb-6 max-w-xs">{description}</p>
      {action}
    </div>
  )
}

// ─── Error Message ────────────────────────────────────────────────────────────
export function ErrorMessage({ message }) {
  return (
    <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-2xl px-4 py-3 text-red-600 text-sm">
      <AlertCircle size={16} className="shrink-0" />
      {message}
    </div>
  )
}

// ─── Stars Rating ─────────────────────────────────────────────────────────────
export function StarRating({ value, onChange, max = 5, readonly = false }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => !readonly && onChange?.(star)}
          className={`transition-all ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'}`}
          disabled={readonly}
        >
          <Star
            size={18}
            className={star <= value ? 'text-purple-600 fill-purple-600' : 'text-purple-200'}
          />
        </button>
      ))}
    </div>
  )
}

// ─── Page Header ──────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, decoration, action }) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          {decoration && <span className="flex items-center">{decoration}</span>}
          <h1 className="font-display font-bold text-2xl md:text-3xl text-purple-950">{title}</h1>
        </div>
        {subtitle && <p className="text-purple-400 font-body text-sm">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-purple-950/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-purple-lg max-w-md w-full p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-semibold text-lg text-purple-950">{title}</h2>
          <button onClick={onClose} className="text-purple-300 hover:text-purple-600 transition-colors text-xl leading-none">&times;</button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ─── Search Bar ───────────────────────────────────────────────────────────────
export function SearchBar({ value, onChange, placeholder }) {
  return (
    <div className="relative">
      <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-300" />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder || 'Search...'}
        className="input-field pl-10"
      />
    </div>
  )
}

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
export function ConfirmDialog({ open, onClose, onConfirm, title, description, loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-purple-500 text-sm mb-6">{description}</p>
      <div className="flex gap-3 justify-end">
        <button onClick={onClose} className="btn-secondary">Cancel</button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className="bg-red-500 hover:bg-red-600 text-white font-display font-semibold px-5 py-2.5 rounded-2xl transition-all duration-200 disabled:opacity-50 flex items-center gap-2"
        >
          {loading && <Spinner />}
          Delete
        </button>
      </div>
    </Modal>
  )
}