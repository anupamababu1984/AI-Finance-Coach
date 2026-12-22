import { describeError } from '../lib/errors.js'

export function Spinner({ className = 'size-5' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:[animation-duration:3s] ${className}`}
    />
  )
}

export function Loading({ children = 'Loading…' }) {
  return (
    <p role="status" className="flex items-center gap-3 py-8 text-slate-600">
      <Spinner /> {children}
    </p>
  )
}

const TONES = {
  error: 'border-red-200 bg-red-50 text-red-900',
  success: 'border-teal-200 bg-teal-50 text-teal-900',
  info: 'border-slate-200 bg-slate-100 text-slate-800',
}

export function Notice({ tone = 'info', children }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-md border px-4 py-3 text-sm break-words ${TONES[tone]}`}
    >
      {children}
    </div>
  )
}

export function ErrorNotice({ title, error, onRetry }) {
  return (
    <Notice tone="error">
      {title && <p className="font-medium">{title}</p>}
      <p>{describeError(error)}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-2 cursor-pointer font-medium underline">
          Try again
        </button>
      )}
    </Notice>
  )
}
