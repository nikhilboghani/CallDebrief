const Call = require('../models/Call');
const Debrief = require('../models/Debrief');
const Workspace = require('../models/Workspace');
const User = require('../models/User');
const { transcribeAudio } = require('../services/assemblyService');
const { analyzeTranscript } = require('../services/geminiService');
const { sendToSlack } = require('../services/slackService');
const { sendDebriefEmail } = require('../services/emailService');

const createCall = async (req, res) => {
  const { title, date, attendees, transcriptText } = req.body;

  if (!title || !date) {
    return res.status(400).json({ message: 'title and date are required' });
  }

  const parsedAttendees = (() => {
    if (!attendees) return [];
    if (Array.isArray(attendees)) return attendees;
    try {
      return JSON.parse(attendees);
    } catch (_error) {
      return String(attendees).split(',').map((s) => s.trim()).filter(Boolean);
    }
  })();

  const audioUrl = req.file?.path || null;
  if (!audioUrl && !transcriptText) {
    return res.status(400).json({ message: 'Either transcriptText or audio is required' });
  }

  const call = await Call.create({
    title,
    date,
    attendees: parsedAttendees,
    transcriptText: transcriptText || null,
    audioUrl,
    workspaceId: req.user.workspaceId,
    uploadedBy: req.user.userId,
    status: 'pending'
  });

  return res.status(201).json(call);
};

const getCalls = async (req, res) => {
  const calls = await Call.find({ workspaceId: req.user.workspaceId })
    .populate('uploadedBy', 'name email')
    .sort({ createdAt: -1 });

  return res.json(calls);
};

const getCallById = async (req, res) => {
  const call = await Call.findOne({ _id: req.params.id, workspaceId: req.user.workspaceId })
    .populate('uploadedBy', 'name email');

  if (!call) {
    return res.status(404).json({ message: 'Call not found' });
  }

  const debrief = await Debrief.findOne({ callId: call._id });
  return res.json({ call, debrief });
};

const deleteCall = async (req, res) => {
  const call = await Call.findOneAndDelete({ _id: req.params.id, workspaceId: req.user.workspaceId });
  if (!call) {
    return res.status(404).json({ message: 'Call not found' });
  }

  await Debrief.deleteOne({ callId: call._id });
  return res.json({ message: 'Call deleted' });
};

const processCall = async (req, res) => {
  const call = await Call.findOne({ _id: req.params.id, workspaceId: req.user.workspaceId });
  if (!call) {
    return res.status(404).json({ message: 'Call not found' });
  }

  try {
    call.status = 'processing';
    await call.save();

    if (!call.transcriptText && call.audioUrl) {
      call.transcriptText = await transcribeAudio(call.audioUrl);
      await call.save();
    }

    if (!call.transcriptText) {
      throw new Error('No transcript available for analysis');
    }

    const analysis = await analyzeTranscript(call.transcriptText);

    const debrief = await Debrief.findOneAndUpdate(
      { callId: call._id },
      { ...analysis, callId: call._id },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    call.status = 'done';
    await call.save();

    const workspace = await Workspace.findById(call.workspaceId);
    await sendToSlack(workspace?.slackWebhookUrl, debrief, call.title);

    const uploader = await User.findById(call.uploadedBy);
    await sendDebriefEmail({
      to: workspace?.summaryEmail || uploader?.email,
      callTitle: call.title,
      debrief
    });

    return res.json({ message: 'Call processed', debrief });
  } catch (error) {
    call.status = 'failed';
    await call.save();
    return res.status(500).json({ message: error.message || 'Failed to process call' });
  }
};

module.exports = {
  createCall,
  getCalls,
  getCallById,
  deleteCall,
  processCall
};