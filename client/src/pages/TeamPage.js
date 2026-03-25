import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import SentimentChart from '../components/SentimentChart';
import ActionItemList from '../components/ActionItemList';

export default function TeamPage() {
  const [calls, setCalls] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/api/calls');

        const enriched = await Promise.all(data.map(async (call) => {
          try {
            const response = await api.get(`/api/debriefs/${call._id}`);
            return { ...call, debrief: response.data };
          } catch (_error) {
            return { ...call, debrief: null };
          }
        }));

        setCalls(enriched);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load team view');
      }
    };

    load();
  }, []);

  const allActionItems = useMemo(() => {
    return calls.flatMap((call) => (call.debrief?.actionItems || []).map((item) => ({ ...item, _id: `${call._id}-${item._id}`, callTitle: call.title })));
  }, [calls]);

  return (
    <div className="space-y-4">
      <section className="card p-4">
        <h2 className="mb-2 text-lg font-semibold">Sentiment Trend</h2>
        <SentimentChart calls={calls.filter((c) => c.debrief)} />
      </section>

      <section className="card p-4">
        <h2 className="mb-2 text-lg font-semibold">Pending Action Items</h2>
        <ActionItemList items={allActionItems.filter((i) => !i.done)} />
      </section>
    </div>
  );
}