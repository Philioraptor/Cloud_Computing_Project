# Sample Gemini Prompt Logic for AI Notes Locker

In the implementation, the text from the uploaded PDF/TXT is passed to the Gemini API (`gemini-2.5-flash` model) using the following prompt structure. This ensures the output is always formatted precisely as expected by the Node.js backend to parse successfully into the MongoDB database.

## System Prompt Context & Request Formatting

```javascript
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
```

## AI Parsing Implementation

By passing `responseMimeType: 'application/json'` in the `@google/genai` configuration, we ensure the Gemini model natively returns a properly stringified JSON object conforming to the schema requested in the prompt.

```javascript
const response = await ai.models.generateContent({
  model: 'gemini-2.5-flash',
  contents: prompt,
  config: {
    responseMimeType: 'application/json',
  }
});

const outputText = response.text();
const result = JSON.parse(outputText); 

// returns { summary: "...", keywords: ["...", "..."] }
```
