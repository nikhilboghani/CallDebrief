const PDFDocument = require('pdfkit');

const generateDebriefPdf = ({ call, debrief }) => {
  const doc = new PDFDocument({ margin: 50 });

  doc.fontSize(22).text('CallDebrief Report', { underline: true });
  doc.moveDown(1);

  doc.fontSize(12);
  doc.text(`Call Title: ${call.title}`);
  doc.text(`Date: ${new Date(call.date).toLocaleDateString()}`);
  doc.text(`Attendees: ${(call.attendees || []).join(', ') || 'N/A'}`);

  doc.moveDown(1);
  doc.fontSize(16).text('Summary');
  doc.fontSize(12).text(debrief.summary || 'N/A');

  doc.moveDown(1);
  doc.fontSize(16).text('Key Decisions');
  (debrief.decisions || []).forEach((decision) => {
    doc.fontSize(12).text(`- ${decision}`);
  });

  doc.moveDown(1);
  doc.fontSize(16).text('Action Items');
  (debrief.actionItems || []).forEach((item) => {
    doc.fontSize(12).text(`- [${item.owner || 'Unassigned'}] ${item.task} ${item.dueDate ? `(${item.dueDate})` : ''}`);
  });

  doc.moveDown(1);
  doc.fontSize(16).text('Client Objections');
  (debrief.objections || []).forEach((objection) => {
    doc.fontSize(12).text(`- ${objection}`);
  });

  doc.moveDown(1);
  doc.fontSize(12).text(`Sentiment: ${debrief.sentiment || 'neutral'}`);
  doc.fontSize(12).text(`Deal Risk: ${debrief.dealRisk || 'medium'}`);
  if (debrief.dealRiskReason) {
    doc.text(`Reason: ${debrief.dealRiskReason}`);
  }

  doc.end();
  return doc;
};

module.exports = { generateDebriefPdf };