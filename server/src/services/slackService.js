const axios = require('axios');

const sendToSlack = async (webhookUrl, debrief, callTitle) => {
  if (!webhookUrl) {
    return;
  }

  await axios.post(webhookUrl, {
    text: `${callTitle} has been analyzed`,
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*${callTitle}* has been analyzed`
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Summary:*\n${debrief.summary || 'N/A'}`
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Sentiment:* ${debrief.sentiment || 'neutral'} | *Deal Risk:* ${debrief.dealRisk || 'medium'}`
        }
      }
    ]
  });
};

module.exports = { sendToSlack };