const mongoose = require('mongoose');

const debriefSchema = new mongoose.Schema({
  callId: { type: mongoose.Schema.Types.ObjectId, ref: 'Call', unique: true },
  summary: { type: String },
  decisions: [{ type: String }],
  actionItems: [{
    task: String,
    owner: String,
    dueDate: String,
    done: { type: Boolean, default: false }
  }],
  objections: [{ type: String }],
  sentiment: { type: String, enum: ['positive', 'neutral', 'negative'] },
  dealRisk: { type: String, enum: ['low', 'medium', 'high'] },
  dealRiskReason: { type: String },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Debrief', debriefSchema);