import SentimentBadge from './SentimentBadge';
import DealRiskBadge from './DealRiskBadge';
import ActionItemList from './ActionItemList';

export default function DebriefView({ debrief, onToggleAction }) {
  if (!debrief) return null;

  return (
    <div className="space-y-4">
      <section className="card p-4">
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Summary</h3>
        <p className="text-sm text-slate-700">{debrief.summary || 'N/A'}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="card p-4">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Key Decisions</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
            {(debrief.decisions || []).map((item, idx) => <li key={`${item}-${idx}`}>{item}</li>)}
          </ul>
        </div>
        <div className="card p-4">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Client Objections</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
            {(debrief.objections || []).map((item, idx) => <li key={`${item}-${idx}`}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className="card p-4">
        <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Action Items</h3>
        <ActionItemList items={debrief.actionItems} onToggle={onToggleAction} />
      </section>

      <section className="card flex flex-wrap items-center gap-3 p-4">
        <SentimentBadge sentiment={debrief.sentiment} />
        <DealRiskBadge risk={debrief.dealRisk} />
        {debrief.dealRiskReason ? <span className="text-sm text-slate-600">Reason: {debrief.dealRiskReason}</span> : null}
      </section>
    </div>
  );
}