import express from "express";
import fetch from "node-fetch";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// Switch via AI_PROVIDER env: "groq" (défaut, gratuit) | "gemini" | "anthropic"
const PROVIDER = process.env.AI_PROVIDER || "groq";

const PROVIDERS = {
  groq: {
    url: "https://api.groq.com/openai/v1/chat/completions",
    getHeaders: () => ({ "Content-Type": "application/json", "Authorization": `Bearer ${process.env.GROQ_API_KEY}` }),
    buildBody: (system, user) => ({
      model: "llama-3.3-70b-versatile",
      max_tokens: 1500,
      temperature: 0.7,
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
    }),
    extractText: (data) => data.choices?.[0]?.message?.content || "{}",
  },
  gemini: {
    url: () => `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
    getHeaders: () => ({ "Content-Type": "application/json" }),
    buildBody: (system, user) => ({
      contents: [{ parts: [{ text: `${system}\n\n${user}` }] }],
      generationConfig: { maxOutputTokens: 1500, temperature: 0.7 },
    }),
    extractText: (data) => data.candidates?.[0]?.content?.parts?.[0]?.text || "{}",
  },
  anthropic: {
    url: "https://api.anthropic.com/v1/messages",
    getHeaders: () => ({ "Content-Type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" }),
    buildBody: (system, user) => ({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      system,
      messages: [{ role: "user", content: user }],
    }),
    extractText: (data) => data.content?.[0]?.text || "{}",
  },
};

router.post("/suggest", requireAuth, async (req, res) => {
  const { completedGames = [], customPrompt = "" } = req.body;
  const system = `Tu es un expert chasseur de succès Steam. Réponds UNIQUEMENT en JSON valide sans texte autour:
{"analysis":"string","suggestions":[{"name":"string","why":"string","tags":["string"],"difficulty":"Facile|Moyen|Difficile|Très difficile","estimatedHours":0,"score":0}]}
Exactement 6 suggestions. Score sur 100.`;
  const user = customPrompt
    ? `${customPrompt}\nMes 100% : ${completedGames.join(", ")}`
    : `Mes jeux 100% complétés : ${completedGames.join(", ")}. Quels jeux dois-je cibler ensuite ?`;

  const provider = PROVIDERS[PROVIDER] || PROVIDERS.groq;
  try {
    const url = typeof provider.url === "function" ? provider.url() : provider.url;
    const r = await fetch(url, { method: "POST", headers: provider.getHeaders(), body: JSON.stringify(provider.buildBody(system, user)) });
    if (!r.ok) throw new Error(`${PROVIDER} API error ${r.status}: ${await r.text()}`);
    const data = await r.json();
    const clean = provider.extractText(data).replace(/```json|```/g, "").trim();
    res.json(JSON.parse(clean));
  } catch (e) {
    console.error(`[AI/${PROVIDER}]`, e.message);
    res.status(500).json({ error: e.message });
  }
});

export default router;
