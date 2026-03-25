const Workspace = require('../models/Workspace');
const User = require('../models/User');

const getWorkspace = async (req, res) => {
  const workspace = await Workspace.findById(req.user.workspaceId);
  if (!workspace) {
    return res.status(404).json({ message: 'Workspace not found' });
  }

  return res.json(workspace);
};

const patchWorkspace = async (req, res) => {
  const { name, slackWebhookUrl, summaryEmail } = req.body;

  const workspace = await Workspace.findById(req.user.workspaceId);
  if (!workspace) {
    return res.status(404).json({ message: 'Workspace not found' });
  }

  if (typeof name === 'string') workspace.name = name;
  if (typeof slackWebhookUrl === 'string') workspace.slackWebhookUrl = slackWebhookUrl || null;
  if (typeof summaryEmail === 'string') workspace.summaryEmail = summaryEmail || null;

  await workspace.save();
  return res.json(workspace);
};

const getMembers = async (req, res) => {
  const members = await User.find({ workspaceId: req.user.workspaceId }).select('-password').sort({ createdAt: -1 });
  return res.json(members);
};

module.exports = { getWorkspace, patchWorkspace, getMembers };