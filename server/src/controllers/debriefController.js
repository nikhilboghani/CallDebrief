const Debrief = require('../models/Debrief');
const Call = require('../models/Call');

const getDebriefByCallId = async (req, res) => {
  const call = await Call.findOne({ _id: req.params.callId, workspaceId: req.user.workspaceId });
  if (!call) {
    return res.status(404).json({ message: 'Call not found' });
  }

  const debrief = await Debrief.findOne({ callId: req.params.callId });
  if (!debrief) {
    return res.status(404).json({ message: 'Debrief not found' });
  }

  return res.json(debrief);
};

const patchActionItem = async (req, res) => {
  const { callId, itemId } = req.params;
  const { done } = req.body;

  const call = await Call.findOne({ _id: callId, workspaceId: req.user.workspaceId });
  if (!call) {
    return res.status(404).json({ message: 'Call not found' });
  }

  const debrief = await Debrief.findOne({ callId });
  if (!debrief) {
    return res.status(404).json({ message: 'Debrief not found' });
  }

  const item = debrief.actionItems.id(itemId);
  if (!item) {
    return res.status(404).json({ message: 'Action item not found' });
  }

  item.done = Boolean(done);
  await debrief.save();

  return res.json(debrief);
};

module.exports = {
  getDebriefByCallId,
  patchActionItem
};