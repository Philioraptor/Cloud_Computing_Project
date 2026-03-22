const { GoogleGenAI } = require('@google/genai');

const parseAiJson = (rawText) => {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Gemini returned an empty response.');
  }

  const trimmed = rawText.trim();

  try {
    return JSON.parse(trimmed);
  } catch (error) {
    const cleaned = trimmed
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '');

    return JSON.parse(cleaned);
  }
};

const generateSummaryAndKeywords = async (text) => {
  if (!text || text.trim() === '') {
    return { summary: 'No text extracted.', keywords: [] };
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // Truncate text if it's too large to save tokens / avoid errors (e.g., limit to first ~10000 chars)
    const truncatedText = text.substring(0, 15000);

    const prompt = `
      You are an AI assistant helping a student summarize their notes.
      Read the following text and provide:
      1. A concise summary of the core concepts (max 3-5 sentences).
      2. A list of 5 to 10 important keywords or key phrases.

      Format the output EXACTLY as JSON with these keys:
      {
        "summary": "your summary here",
        "keywords": ["keyword1", "keyword2", ...]
      }

      Text to analyze:
      """
      ${truncatedText}
      """
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const outputText =
      typeof response.text === 'string'
        ? response.text
        : response.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';

    const result = parseAiJson(outputText);

    return {
      summary: typeof result.summary === 'string' ? result.summary : 'Summary unavailable.',
      keywords: Array.isArray(result.keywords) ? result.keywords : [],
    };

  } catch (error) {
    console.error('Gemini API Error:', error);
    // Fallback if AI fails
    return {
      summary: 'AI summary generation failed. Please review the note manually.',
      keywords: ['AI_Error']
    };
  }
};

const generateEmbedding = async (text) => {
  if (!text || text.trim() === '') return null;
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    // Truncate to avoid exceeding embedding token limits
    const truncatedText = text.substring(0, 10000); 
    const response = await ai.models.embedContent({
      model: 'text-embedding-004',
      contents: truncatedText,
    });
    return response.embeddings?.[0]?.values || null;
  } catch (error) {
    console.error('Generating embedding failed:', error);
    return null;
  }
};

module.exports = { generateSummaryAndKeywords, generateEmbedding };
