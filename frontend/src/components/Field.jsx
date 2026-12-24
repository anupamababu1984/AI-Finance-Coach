/** A labelled form control. The label wraps the control, so no id is needed. */
export function Field({ label, hint, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  )
}

export function NumberInput({ value, onChange, ...props }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      min="0"
      step="any"
      required
      className="input tabular-nums"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      {...props}
    />
  )
}
