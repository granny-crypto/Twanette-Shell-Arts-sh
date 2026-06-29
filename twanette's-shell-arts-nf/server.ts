import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize GoogleGenAI lazily to avoid startup crashes if key is unconfigured
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not defined in environment variables.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Translation Endpoint
app.post('/api/translate', async (req, res) => {
  try {
    const { texts, targetLanguage } = req.body;
    if (!texts || !Array.isArray(texts)) {
      return res.status(400).json({ error: 'texts must be an array of strings.' });
    }

    if (texts.length === 0) {
      return res.json({ translatedTexts: [] });
    }

    const target = targetLanguage === 'af' ? 'Afrikaans' : 'English';
    const source = targetLanguage === 'af' ? 'English' : 'Afrikaans';

    const prompt = `You are an expert bilingual South African translator fluent in both Afrikaans and English.
Translate the following list of texts from ${source} to ${target}.
The context is a highly elegant, artistic, premium beach-side boutique selling bespoke shell art, incense holders, and seaside decor.
Keep the translation highly poetic, sophisticated, and authentic.
Do not add any preamble, explanations, notes, or wrap in markdown blocks. Return a valid JSON array of strings in the exact same order as the inputs.

Input texts to translate:
${JSON.stringify(texts, null, 2)}`;

    const ai = getAiClient();
    
    // Attempt with fallback models to ensure maximum uptime and bypass temporary model overloads (503)
    const modelsToTry = ['gemini-2.5-flash', 'gemini-1.5-flash', 'gemini-2.5-pro'];
    let response: any = null;
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        console.log(`Attempting translation with model: ${modelName}`);
        response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });
        if (response) {
          console.log(`Translation successfully completed using model: ${modelName}`);
          break;
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Model ${modelName} failed or busy:`, err.message || err);
      }
    }

    if (!response) {
      throw lastError || new Error('All translation models are currently unavailable.');
    }

    const textOutput = response.text || '[]';
    let translatedTexts: string[] = [];
    try {
      const parsed = JSON.parse(textOutput);
      if (Array.isArray(parsed)) {
        translatedTexts = parsed;
      } else if (parsed && typeof parsed === 'object') {
        // If it's an object, search for any array property or key like "translations" or "translatedTexts"
        if (parsed.translatedTexts && Array.isArray(parsed.translatedTexts)) {
          translatedTexts = parsed.translatedTexts;
        } else if (parsed.translations && Array.isArray(parsed.translations)) {
          translatedTexts = parsed.translations;
        } else {
          const firstArrayVal = Object.values(parsed).find(val => Array.isArray(val)) as string[];
          if (firstArrayVal) {
            translatedTexts = firstArrayVal;
          }
        }
      }
    } catch (e) {
      console.error('Failed to parse Gemini translation output directly:', e);
      // Fallback: search for something that looks like a JSON array in the text using regex
      const match = textOutput.match(/\[\s*".*?"\s*\]/s);
      if (match) {
        try {
          translatedTexts = JSON.parse(match[0]);
        } catch (_) {}
      }
    }

    // Ensure we fall back to the input texts if we couldn't parse anything valid
    if (translatedTexts.length === 0) {
      translatedTexts = texts;
    }

    res.json({ translatedTexts });
  } catch (err: any) {
    console.error('Translation error on server:', err);
    res.status(500).json({ error: err.message || 'Failed to translate' });
  }
});

// Vite or Static Assets middleware setup
async function setupApp() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on http://0.0.0.0:${PORT}`);
  });
}

setupApp().catch((err) => {
  console.error('Failed to start server:', err);
});
