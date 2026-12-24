import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { formatDate } from '../lib/format.js'
import StatusBadge from './StatusBadge.jsx'

export default function PlanSummary({ plan, title }) {
  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
          <span>Version {plan.version}</span>
          <span>{formatDate(plan.created_at)}</span>
          <StatusBadge status={plan.status} />
        </p>
      </header>
      <article className="prose prose-slate mt-6 max-w-none overflow-x-auto rounded-lg border border-slate-200 bg-white p-5 sm:p-8">
        {plan.summary ? (
          <Markdown remarkPlugins={[remarkGfm]}>{plan.summary}</Markdown>
        ) : (
          <p>This plan has no summary.</p>
        )}
      </article>
    </>
  )
}
