const nodemailer = require('nodemailer');

const createTransport = () => {
  if (!process.env.SMTP_HOST) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: process.env.SMTP_USER ? {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    } : undefined
  });
};

const sendDebriefEmail = async ({ to, callTitle, debrief }) => {
  const transporter = createTransport();
  if (!transporter || !to) {
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'no-reply@calldebrief.local',
    to,
    subject: `CallDebrief Summary: ${callTitle}`,
    text: [
      `Call: ${callTitle}`,
      '',
      `Summary: ${debrief.summary || 'N/A'}`,
      '',
      `Sentiment: ${debrief.sentiment || 'neutral'}`,
      `Deal Risk: ${debrief.dealRisk || 'medium'}`
    ].join('\n')
  });
};

module.exports = { sendDebriefEmail };