const axios = require('axios');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const transcribeAudio = async (audioUrl) => {
  if (!process.env.ASSEMBLYAI_API_KEY) {
    throw new Error('ASSEMBLYAI_API_KEY is not configured');
  }

  const headers = { authorization: process.env.ASSEMBLYAI_API_KEY };

  const { data } = await axios.post(
    'https://api.assemblyai.com/v2/transcript',
    { audio_url: audioUrl },
    { headers }
  );

  const transcriptId = data.id;

  while (true) {
    const { data: result } = await axios.get(
      `https://api.assemblyai.com/v2/transcript/${transcriptId}`,
      { headers }
    );

    if (result.status === 'completed') {
      return result.text;
    }

    if (result.status === 'error') {
      throw new Error(result.error || 'Transcription failed');
    }

    await wait(3000);
  }
};

module.exports = { transcribeAudio };