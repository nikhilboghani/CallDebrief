const mongoose = require('mongoose');

const callSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date, required: true },
  attendees: [{ type: String }],
  transcriptText: { type: String, default: null },
  audioUrl: { type: String, default: null },
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace' },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: {
    type: String,
    enum: ['pending', 'processing', 'done', 'failed'],
    default: 'pending'
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Call', callSchema);