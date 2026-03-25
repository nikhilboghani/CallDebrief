import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import ProcessingSpinner from '../components/ProcessingSpinner';

export default function UploadPage() {
  const [mode, setMode] = useState('transcript');
  const [processing, setProcessing] = useState(false);
  const [form, setForm] = useState({ title: '', date: '', attendees: '', transcriptText: '', audio: null });

  const onSubmit = async (e) => {
    e.preventDefault();

    try {
      setProcessing(true);

      const payload = new FormData();
      payload.append('title', form.title);
      payload.append('date', form.date);
      payload.append('attendees', form.attendees);

      if (mode === 'transcript') {
        payload.append('transcriptText', form.transcriptText);
      } else if (form.audio) {
        payload.append('audio', form.audio);
      }

      const { data: call } = await api.post('/api/calls', payload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      await api.post(`/api/calls/${call._id}/process`);
      toast.success('Call uploaded and analyzed');

      setForm({ title: '', date: '', attendees: '', transcriptText: '', audio: null });
      const input = document.getElementById('audio-upload');
      if (input) input.value = '';
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload/process call');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      {processing ? <ProcessingSpinner text="AI is analyzing your call. This can take a minute..." /> : null}

      <form onSubmit={onSubmit} className="card space-y-4 p-5">
        <h2 className="text-lg font-semibold">Upload Call</h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <input required className="input" placeholder="Call title" value={form.title} onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))} />
          <input required className="input" type="date" value={form.date} onChange={(e) => setForm((s) => ({ ...s, date: e.target.value }))} />
        </div>

        <input className="input" placeholder="Attendees (comma separated)" value={form.attendees} onChange={(e) => setForm((s) => ({ ...s, attendees: e.target.value }))} />

        <div className="flex gap-2">
          <button type="button" className={mode === 'transcript' ? 'btn-primary' : 'btn-ghost'} onClick={() => setMode('transcript')}>Paste Transcript</button>
          <button type="button" className={mode === 'audio' ? 'btn-primary' : 'btn-ghost'} onClick={() => setMode('audio')}>Upload Audio</button>
        </div>

        {mode === 'transcript' ? (
          <textarea
            required
            rows="12"
            className="input"
            placeholder="Paste transcript here"
            value={form.transcriptText}
            onChange={(e) => setForm((s) => ({ ...s, transcriptText: e.target.value }))}
          />
        ) : (
          <input id="audio-upload" required type="file" className="input" accept="audio/*,video/*" onChange={(e) => setForm((s) => ({ ...s, audio: e.target.files?.[0] || null }))} />
        )}

        <button className="btn-primary" disabled={processing}>{processing ? 'Processing...' : 'Upload & Analyze'}</button>
      </form>
    </div>
  );
}