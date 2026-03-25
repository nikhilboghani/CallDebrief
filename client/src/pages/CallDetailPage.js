import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import DebriefView from '../components/DebriefView';
import ProcessingSpinner from '../components/ProcessingSpinner';

export default function CallDetailPage() {
  const { id } = useParams();
  const [call, setCall] = useState(null);
  const [debrief, setDebrief] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get(`/api/calls/${id}`);
      setCall(data.call);
      setDebrief(data.debrief);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load call');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const toggleActionItem = async (itemId, done) => {
    try {
      const { data } = await api.patch(`/api/debriefs/${id}/actionitems/${itemId}`, { done });
      setDebrief(data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update action item');
    }
  };

  const downloadPdf = async () => {
    try {
      const response = await api.get(`/api/export/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${call.title}_debrief.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to export PDF');
    }
  };

  const sendSlack = async () => {
    try {
      await api.post(`/api/export/${id}/slack`, {});
      toast.success('Sent to Slack');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send to Slack');
    }
  };

  if (loading) return <ProcessingSpinner text="Loading call..." />;
  if (!call) return <p className="text-sm text-slate-500">Call not found.</p>;

  return (
    <div className="space-y-4">
      <section className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">{call.title}</h2>
            <p className="text-sm text-slate-500">{new Date(call.date).toLocaleDateString()} | Attendees: {(call.attendees || []).join(', ') || 'N/A'}</p>
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={downloadPdf}>Download PDF</button>
            <button className="btn-primary" onClick={sendSlack}>Send to Slack</button>
          </div>
        </div>
      </section>

      {call.status === 'processing' ? <ProcessingSpinner /> : null}
      {debrief ? <DebriefView debrief={debrief} onToggleAction={toggleActionItem} /> : <p className="text-sm text-slate-500">Debrief not available yet.</p>}
    </div>
  );
}