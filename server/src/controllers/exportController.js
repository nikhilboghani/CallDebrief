const Call = require('../models/Call');
const Debrief = require('../models/Debrief');
const Workspace = require('../models/Workspace');
const { generateDebriefPdf } = require('../services/pdfService');
const { sendToSlack } = require('../services/slackService');

const exportPdf = async (req, res) => {
  const call = await Call.findOne({ _id: req.params.callId, workspaceId: req.user.workspaceId });
  if (!call) {
    return res.status(404).json({ message: 'Call not found' });
  }

  const debrief = await Debrief.findOne({ callId: call._id });
  if (!debrief) {
    return res.status(404).json({ message: 'Debrief not found' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${call.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_debrief.pdf"`);

  const doc = generateDebriefPdf({ call, debrief });
  doc.pipe(res);
};

const exportSlack = async (req, res) => {
  const call = await Call.findOne({ _id: req.params.callId, workspaceId: req.user.workspaceId });
  if (!call) {
    return res.status(404).json({ message: 'Call not found' });
  }

  const debrief = await Debrief.findOne({ callId: call._id });
  if (!debrief) {
    return res.status(404).json({ message: 'Debrief not found' });
  }

  const workspace = await Workspace.findById(req.user.workspaceId);
  const webhook = req.body.webhookUrl || workspace?.slackWebhookUrl;
  if (!webhook) {
    return res.status(400).json({ message: 'Slack webhook URL not configured' });
  }

  await sendToSlack(webhook, debrief, call.title);
  return res.json({ message: 'Sent to Slack' });
};

module.exports = { exportPdf, exportSlack };