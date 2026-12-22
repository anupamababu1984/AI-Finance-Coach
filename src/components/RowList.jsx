/**
 * Add/remove list of editable rows.
 * columns: [{ key, label, type: 'text' | 'number', placeholder? }]
 */
export default function RowList({ title, hint, columns, rows, onChange, createRow, addLabel }) {
  const updateRow = (id, key, value) =>
    onChange(rows.map((row) => (row.id === id ? { ...row, [key]: value } : row)))

  return (
    <fieldset>
      <legend className="font-medium">{title}</legend>
      {hint && <p className="text-sm text-slate-600">{hint}</p>}
      {rows.length > 0 && (
        <ul className="mt-3 space-y-3">
          {rows.map((row, index) => (
            <li key={row.id} className="flex flex-wrap items-end gap-3 sm:flex-nowrap">
              {columns.map((column) => (
                <label
                  key={column.key}
                  className={column.type === 'text' ? 'w-full min-w-0 sm:flex-1' : 'min-w-0 flex-1 sm:w-36 sm:flex-none'}
                >
                  <span className={`mb-1 block text-xs text-slate-600 ${index > 0 ? 'sm:sr-only' : ''}`}>
                    {column.label}
                  </span>
                  <input
                    {...(column.type === 'number'
                      ? { type: 'number', inputMode: 'decimal', min: 0, step: 'any' }
                      : { type: 'text' })}
                    required
                    placeholder={column.placeholder}
                    className="input tabular-nums"
                    value={row[column.key]}
                    onChange={(event) => updateRow(row.id, column.key, event.target.value)}
                  />
                </label>
              ))}
              <button
                type="button"
                onClick={() => onChange(rows.filter((other) => other.id !== row.id))}
                aria-label={`Remove ${row.label || `row ${index + 1}`} from ${title.toLowerCase()}`}
                className="btn btn-quiet"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => onChange([...rows, createRow()])} className="btn btn-secondary mt-3">
        {addLabel}
      </button>
    </fieldset>
  )
}
