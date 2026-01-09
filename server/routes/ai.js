const express = require('express');
const router = express.Router();

// POST /api/ai
// Body: { prompt: string }
router.post('/', async (req, res) => {
  try {
    const apiKey = process.env.AI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: 'AI_API_KEY not configured on server' });

    const { prompt } = req.body || {};
    if (!prompt || !String(prompt).trim()) return res.status(400).json({ error: 'Missing prompt' });

    // Ensure `fetch` is available (Node v18+). If not, ask the user to install node-fetch.
    if (typeof fetch !== 'function') {
      try {
        // try to polyfill with node-fetch if available
        // eslint-disable-next-line global-require
        global.fetch = require('node-fetch');
      } catch (e) {
        return res.status(500).json({ error: 'Server missing global fetch. Use Node v18+ or install node-fetch in server.' });
      }
    }

    // Google Generative Language (Gemini) endpoint using API key query param.
    const url = `https://generativelanguage.googleapis.com/v1beta2/models/text-bison-001:generateText?key=${encodeURIComponent(apiKey)}`;

    const body = {
      prompt: { text: String(prompt) },
      temperature: 0.2,
      maxOutputTokens: 512,
    };

    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const rawText = await r.text().catch(() => null);

    if (!r.ok) {
      console.error('AI provider non-OK:', r.status, rawText);
      return res.status(r.status).json({ error: `AI provider error`, providerStatus: r.status, providerBody: rawText });
    }

    let data = null;
    try {
      data = JSON.parse(rawText);
    } catch (e) {
      data = null;
    }

    // Attempt to extract text from common Gemini response shapes
    let text = '';
    try {
      if (data) {
        if (data.candidates && data.candidates.length) {
          // candidate.output or candidate.content
          const c = data.candidates[0];
          if (typeof c.output === 'string') text = c.output;
          if (!text && c.output && c.output[0] && c.output[0].content) {
            text = c.output[0].content.map((p) => p.text || '').join('');
          }
          if (!text && c.content && Array.isArray(c.content)) {
            text = c.content.map((p) => p.text || '').join('');
          }
        }
        // fallback to other possible shapes
        if (!text && data.output && Array.isArray(data.output) && data.output[0] && data.output[0].content) {
          text = data.output[0].content.map((p) => p.text || '').join('');
        }
        if (!text && data.output && typeof data.output === 'string') text = data.output;
      }
    } catch (e) {
      console.error('Failed to parse provider response', e);
    }

    // Return both extracted text and raw payload for debugging in case parsing fails
    return res.json({ text: text || '', raw: data || rawText });
  } catch (err) {
    console.error('AI route error:', err);
    return res.status(500).json({ error: 'Server error calling AI provider' });
  }
});

module.exports = router;
