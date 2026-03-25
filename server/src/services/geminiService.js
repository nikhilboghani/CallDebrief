const { GoogleGenerativeAI } = require('@google/generative-ai');
const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
const MAX_RETRIES = Number(process.env.GEMINI_MAX_RETRIES || 2);
const FALLBACK_ON_QUOTA = String(process.env.GEMINI_FALLBACK_ON_QUOTA || 'true').toLowerCase() !== 'false';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const stripMarkdownCodeFence = (raw) => {
  return raw.replace(/```json|```/g, '').trim();
};

const safeParse = (text) => {
  try {
    return JSON.parse(stripMarkdownCodeFence(text));
  } catch (_error) {
    // fallback: try to extract first JSON object from raw output
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(text.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Failed to parse Gemini response as JSON');
  }
};

const normalize = (analysis) => ({
  summary: analysis.summary || '',
  decisions: Array.isArray(analysis.decisions) ? analysis.decisions : [],
  actionItems: Array.isArray(analysis.actionItems) ? analysis.actionItems.map((item) => ({
    task: item.task || '',
    owner: item.owner || 'Unassigned',
    dueDate: item.dueDate || null
  })) : [],
  objections: Array.isArray(analysis.objections) ? analysis.objections : [],
  sentiment: ['positive', 'neutral', 'negative'].includes(analysis.sentiment) ? analysis.sentiment : 'neutral',
  dealRisk: ['low', 'medium', 'high'].includes(analysis.dealRisk) ? analysis.dealRisk : 'medium',
  dealRiskReason: analysis.dealRiskReason || ''
});

const buildFallbackAnalysis = (transcript) => {
  const compact = String(transcript || '')
    .replace(/\s+/g, ' ')
    .trim();

  const summary = compact
    ? compact.slice(0, 600) + (compact.length > 600 ? '...' : '')
    : 'Transcript captured, but AI analysis is currently unavailable due to model quota limits.';

  return normalize({
    summary,
    decisions: [],
    actionItems: [],
    objections: [],
    sentiment: 'neutral',
    dealRisk: 'medium',
    dealRiskReason: 'Generated via fallback because Gemini quota was exceeded.'
  });
};

const parseRetryDelayMs = (message) => {
  const match = String(message || '').match(/retry in\s+([0-9]+(?:\.[0-9]+)?)s/i);
  if (!match) return 1500;
  return Math.max(500, Math.ceil(Number(match[1]) * 1000));
};

const isQuotaError = (message) => String(message || '').includes('Quota exceeded for metric');

const analyzeTranscript = async (transcript) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: DEFAULT_GEMINI_MODEL });

  const prompt = `
You are an expert sales call analyst.
Analyze the following call transcript and return ONLY a valid JSON object.
No explanation. No markdown. Just raw JSON.

{
  "summary": "3-5 line overview",
  "decisions": ["decision 1", "decision 2"],
  "actionItems": [
    { "task": "string", "owner": "string", "dueDate": "string or null" }
  ],
  "objections": ["objection 1"],
  "sentiment": "positive | neutral | negative",
  "dealRisk": "low | medium | high",
  "dealRiskReason": "one line reason"
}

Transcript:
${transcript}
`;

  let result;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      result = await model.generateContent(prompt);
      break;
    } catch (error) {
      const message = String(error.message || '');

      if (message.includes('is not found for API version')) {
        throw new Error(`Configured Gemini model "${DEFAULT_GEMINI_MODEL}" is not available for generateContent. Set GEMINI_MODEL to a supported model (for example: gemini-2.0-flash).`);
      }

      const canRetry = message.includes('[429 Too Many Requests]') && attempt < MAX_RETRIES;
      if (canRetry) {
        await wait(parseRetryDelayMs(message));
        continue;
      }

      if (isQuotaError(message) && FALLBACK_ON_QUOTA) {
        return buildFallbackAnalysis(transcript);
      }

      throw error;
    }
  }

  const text = result.response.text();
  return normalize(safeParse(text));
};

module.exports = { analyzeTranscript };
