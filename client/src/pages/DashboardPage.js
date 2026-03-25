import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import CallCard from '../components/CallCard';
import EmptyState from '../components/EmptyState';

export default function DashboardPage() {
  const [calls, setCalls] = useState([]);
  const [debriefs, setDebriefs] = useState({});
  const [search, setSearch] = useState('');
  const [sentiment, setSentiment] = useState('all');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/api/calls');
        setCalls(data);

        const details = await Promise.all(data.map(async (call) => {
          try {
            const response = await api.get(`/api/debriefs/${call._id}`);
            return [call._id, response.data];
          } catch (_err) {
            return [call._id, null];
          }
        }));

        setDebriefs(Object.fromEntries(details));
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load calls');
      }
    };

    load();
  }, []);

  const enriched = calls.map((call) => ({ ...call, debrief: debriefs[call._id] || null }));

  const filtered = useMemo(() => {
    return enriched.filter((call) => {
      const matchesSearch = call.title.toLowerCase().includes(search.toLowerCase());
      const matchesSentiment = sentiment === 'all' || call.debrief?.sentiment === sentiment;
      return matchesSearch && matchesSentiment;
    });
  }, [enriched, search, sentiment]);

  const stats = useMemo(() => {
    const analyzed = enriched.filter((c) => c.debrief);
    const openActionItems = analyzed.reduce((sum, c) => sum + (c.debrief.actionItems || []).filter((i) => !i.done).length, 0);
    return {
      total: calls.length,
      analyzed: analyzed.length,
      openActionItems
    };
  }, [calls, enriched]);

  return (
    <div className="space-y-4">
      <section className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4"><p className="text-xs text-slate-500">Total Calls</p><p className="text-2xl font-bold">{stats.total}</p></div>
        <div className="card p-4"><p className="text-xs text-slate-500">Analyzed</p><p className="text-2xl font-bold">{stats.analyzed}</p></div>
        <div className="card p-4"><p className="text-xs text-slate-500">Open Action Items</p><p className="text-2xl font-bold">{stats.openActionItems}</p></div>
      </section>

      <section className="card flex flex-col gap-3 p-4 sm:flex-row">
        <input className="input" placeholder="Search call title" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input sm:max-w-44" value={sentiment} onChange={(e) => setSentiment(e.target.value)}>
          <option value="all">All sentiment</option>
          <option value="positive">Positive</option>
          <option value="neutral">Neutral</option>
          <option value="negative">Negative</option>
        </select>
      </section>

      {filtered.length ? (
        <section className="grid gap-3 md:grid-cols-2">
          {filtered.map((call) => <CallCard key={call._id} call={call} />)}
        </section>
      ) : (
        <EmptyState title="No calls yet" body="Upload your first call transcript or audio to generate AI debriefs." />
      )}
    </div>
  );
}