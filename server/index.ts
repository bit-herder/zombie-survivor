import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildTauntPrompt } from './taunt-templates.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = parseInt(process.env['PORT'] ?? '3001', 10);
const LLM_API_KEY = process.env['LLM_API_KEY'] ?? '';
const LLM_API_URL = process.env['LLM_API_URL'] ?? 'https://api.deepinfra.com/v1/openai';
const LLM_MODEL = process.env['LLM_MODEL'] ?? 'deepseek-ai/DeepSeek-V4-Flash';

app.use(express.json());

// Serve static files from the client build
const clientDist = path.join(__dirname, '..', 'dist-client');
app.use(express.static(clientDist));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', game: 'zombie-survivor' });
});

// AI Taunt endpoint
app.post('/api/taunt', async (req, res) => {
  const { zombieType = 'normal', wave = 1 } = req.body as {
    zombieType?: string;
    wave?: number;
  };

  if (!LLM_API_KEY) {
    // Fallback: return a random taunt without calling the API
    const fallbacks = [
      'Braaains...', 'Fresh meat!', 'Can\'t run forever!', 'Join us...',
      'The horde grows!', 'Delicious...', 'Run, little human!', 'We hunger!',
    ];
    return res.json({ taunt: fallbacks[Math.floor(Math.random() * fallbacks.length)] });
  }

  try {
    const prompt = buildTauntPrompt(zombieType, wave);

    const response = await fetch(`${LLM_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${LLM_API_KEY}`,
      },
      body: JSON.stringify({
        model: LLM_MODEL,
        messages: [
          { role: 'system', content: 'You generate short, creepy zombie taunts for a game. Respond with only the taunt text.' },
          { role: 'user', content: prompt },
        ],
        max_tokens: 40,
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('LLM API error:', response.status, errText);
      throw new Error(`LLM API error: ${response.status}`);
    }

    const data = await response.json() as {
      choices?: { message?: { content?: string } }[];
    };
    const taunt = data?.choices?.[0]?.message?.content?.trim() ?? 'Braaains...';
    res.json({ taunt: taunt.slice(0, 120) });
  } catch (err) {
    console.error('Taunt fetch error:', err);
    res.json({ taunt: 'Braaains...' });
  }
});

// SPA fallback — serve index.html for any non-API, non-static route
app.get('*', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Zombie Survivor server listening on port ${PORT}`);
});
