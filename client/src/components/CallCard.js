import { Link } from 'react-router-dom';
import SentimentBadge from './SentimentBadge';
import DealRiskBadge from './DealRiskBadge';

export default function CallCard({ call }) {
  return (
    <Link to={`/calls/${call._id}`} className="card block p-4 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{call.title}</h3>
          <p className="text-xs text-slate-500">{new Date(call.date).toLocaleDateString()}</p>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{call.status}</span>
      </div>
      {call.debrief ? (
        <div className="mt-3 flex items-center gap-2">
          <SentimentBadge sentiment={call.debrief.sentiment} />
          <DealRiskBadge risk={call.debrief.dealRisk} />
        </div>
      ) : null}
    </Link>
  );
}