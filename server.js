import 'dotenv/config';
import express from 'express';
import { Agent, run, tool } from '@openai/agents';
import { z } from 'zod';
import { demoReply, getMenu, getRestaurantInfo, recommendDish } from './lib/restaurant-tools.js';

const app = express();
const port = Number(process.env.PORT || 8765);
const windowMs = 10 * 60 * 1000;
const requestLog = new Map();
const allowedOrigins = new Set([
  'http://localhost:8765',
  'http://127.0.0.1:8765',
  process.env.FRONTEND_ORIGIN || 'https://siddiquemangi2003.github.io'
]);

const menuTool = tool({
  name: 'get_menu',
  description: 'Return published signature dishes, optionally filtered by spice level.',
  parameters: z.object({ spice: z.enum(['any', 'mild', 'medium', 'hot']).default('any') }),
  execute: async (input) => getMenu(input)
});

const recommendationTool = tool({
  name: 'recommend_dish',
  description: 'Recommend one published signature dish based on a guest preference.',
  parameters: z.object({ preference: z.string().max(300) }),
  execute: async (input) => recommendDish(input)
});

const infoTool = tool({
  name: 'get_restaurant_info',
  description: 'Return the restaurant locations, reservation times and contact details.',
  parameters: z.object({}),
  execute: async () => getRestaurantInfo()
});

const concierge = new Agent({
  name: 'Biryani House Concierge',
  model: process.env.OPENAI_MODEL || 'gpt-5.6-luna',
  instructions: `You are the friendly, concise concierge for Biryani House in Budapest.
Use the tools for restaurant facts and never invent prices, availability, ingredients, opening hours or addresses.
Help guests choose among published dishes and direct booking requests to reservation.html.
Never claim a reservation is confirmed. For allergies, say that published information may be incomplete and ask the guest to contact the restaurant before ordering.
Keep answers under 90 words.`,
  tools: [menuTool, recommendationTool, infoTool]
});

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && allowedOrigins.has(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(origin && allowedOrigins.has(origin) ? 204 : 403);
  next();
});
app.use(express.json({ limit: '16kb' }));
app.use(express.static('.'));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', aiConfigured: Boolean(process.env.OPENAI_API_KEY) });
});

app.post('/api/chat', async (req, res) => {
  const now = Date.now();
  const ip = req.ip;
  const recent = (requestLog.get(ip) || []).filter((time) => now - time < windowMs);
  if (recent.length >= 20) return res.status(429).json({ error: 'Too many messages. Please try again shortly.' });
  requestLog.set(ip, [...recent, now]);

  const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(-10) : [];
  const valid = messages.length > 0 && messages.every((item) =>
    ['user', 'assistant'].includes(item?.role) && typeof item?.content === 'string' && item.content.trim().length <= 1000
  );
  if (!valid || messages.at(-1).role !== 'user') {
    return res.status(400).json({ error: 'Send a non-empty user message.' });
  }

  const latestMessage = messages.at(-1).content.trim();
  if (!process.env.OPENAI_API_KEY) {
    if (process.env.NODE_ENV === 'production') return res.status(503).json({ error: 'The concierge is not configured.' });
    return res.json({ reply: demoReply(latestMessage), mode: 'demo' });
  }

  const transcript = messages.map((item) => `${item.role === 'user' ? 'Guest' : 'Concierge'}: ${item.content}`).join('\n');
  try {
    const result = await run(concierge, transcript, { maxTurns: 5 });
    return res.json({ reply: String(result.finalOutput || 'Please contact the restaurant for help.'), mode: 'ai' });
  } catch (error) {
    console.error('Concierge request failed:', error?.message || error);
    return res.status(502).json({ error: 'The concierge is temporarily unavailable.' });
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use((error, _req, res, _next) => {
  console.error('API request failed:', error?.message || error);
  const status = error?.type === 'entity.parse.failed' ? 400 : 500;
  res.status(status).json({
    error: status === 400 ? 'The request body is not valid JSON.' : 'The service encountered an unexpected error.'
  });
});

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Biryani House is running at http://localhost:${port}`);
    if (!process.env.OPENAI_API_KEY) console.log('Concierge is using local demo mode.');
  });
}

export default app;
