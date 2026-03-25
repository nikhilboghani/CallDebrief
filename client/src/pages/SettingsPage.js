import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const [workspace, setWorkspace] = useState({ name: '', slackWebhookUrl: '', summaryEmail: '' });
  const [members, setMembers] = useState([]);
  const [invite, setInvite] = useState({ email: '', name: '' });

  const load = async () => {
    try {
      const [workspaceRes, membersRes] = await Promise.all([
        api.get('/api/workspace'),
        api.get('/api/workspace/members')
      ]);
      setWorkspace(workspaceRes.data);
      setMembers(membersRes.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load settings');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/api/workspace', {
        name: workspace.name,
        slackWebhookUrl: workspace.slackWebhookUrl || '',
        summaryEmail: workspace.summaryEmail || ''
      });
      toast.success('Workspace updated');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update workspace');
    }
  };

  const inviteMember = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/auth/invite', invite);
      toast.success('Member invited');
      setInvite({ email: '', name: '' });
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to invite member');
    }
  };

  return (
    <div className="space-y-4">
      <form className="card space-y-3 p-4" onSubmit={save}>
        <h2 className="text-lg font-semibold">Workspace Settings</h2>
        <input className="input" value={workspace.name || ''} onChange={(e) => setWorkspace((s) => ({ ...s, name: e.target.value }))} placeholder="Workspace name" />
        <input className="input" value={workspace.slackWebhookUrl || ''} onChange={(e) => setWorkspace((s) => ({ ...s, slackWebhookUrl: e.target.value }))} placeholder="Slack webhook URL" />
        <input className="input" value={workspace.summaryEmail || ''} onChange={(e) => setWorkspace((s) => ({ ...s, summaryEmail: e.target.value }))} placeholder="Summary email (optional)" />
        <button className="btn-primary" disabled={user?.role !== 'admin'}>Save Settings</button>
      </form>

      <form className="card space-y-3 p-4" onSubmit={inviteMember}>
        <h2 className="text-lg font-semibold">Invite Member</h2>
        <input className="input" value={invite.name} onChange={(e) => setInvite((s) => ({ ...s, name: e.target.value }))} placeholder="Name (optional)" />
        <input className="input" type="email" required value={invite.email} onChange={(e) => setInvite((s) => ({ ...s, email: e.target.value }))} placeholder="Email" />
        <button className="btn-primary" disabled={user?.role !== 'admin'}>Send Invite</button>
      </form>

      <section className="card p-4">
        <h2 className="mb-2 text-lg font-semibold">Members</h2>
        <ul className="space-y-1 text-sm text-slate-700">
          {members.map((member) => (
            <li key={member._id}>{member.name} ({member.email}) - {member.role}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}