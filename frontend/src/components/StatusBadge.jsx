const STYLES = {
  active: ['Active', 'bg-teal-100 text-teal-900'],
  superseded: ['Superseded', 'bg-slate-200 text-slate-700'],
  failed: ['Failed', 'bg-red-100 text-red-900'],
  archived: ['Archived', 'bg-slate-200 text-slate-700'],
}

export default function StatusBadge({ status }) {
  const [label, style] = STYLES[status] ?? [status, 'bg-slate-200 text-slate-700']
  return <span className={`rounded px-2 py-0.5 text-xs font-medium ${style}`}>{label}</span>
}
