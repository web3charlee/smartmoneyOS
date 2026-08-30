// Vercel serverless function — this is the ONLY place the Gemini API key
// exists. It runs on Vercel's servers, never in the browser, so the key
// can't be stolen from the site's JS. Vercel auto-detects anything in /api
// as a function; no extra config needed.
//
// Uses Google's Gemini API (free tier via Google AI Studio — no credit
// card required, ~1,500 requests/day on gemini-2.5-flash, more than
// enough for a demo). Env var required: GEMINI_API_KEY, set in Vercel
// project settings, not in this file, not in git.

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not set on the server" });
  }

  const { prompt, portfolio } = req.body || {};
  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Missing 'prompt' string in request body" });
  }

  // Guardrail: the model is only allowed to reason over the numbers we hand
  // it, not invent balances/yields/actions on its own (playbook requirement).
  const portfolioBlock = portfolio
    ? `Here is the user's real current portfolio data — use ONLY these numbers, never invent or estimate different ones:\n${JSON.stringify(portfolio, null, 2)}`
    : "No portfolio data is currently available for this user (wallet not connected, or the read failed). Say so plainly rather than guessing at balances or positions.";

  const systemPrompt = `You are the AI copilot inside SmartMoney OS, a DeFi agent operating system on BNB Chain. You help users understand their portfolio and recommend one of four agent categories: Rebalancing, Grid Trading, Yield Optimisation, or Health Factor Monitoring.

Rules:
- Never state a specific balance, APY, or health factor number that isn't given to you below — if you don't have it, say you don't have it.
- Never claim a transaction happened or that an agent is active unless the data below says so.
- Keep answers to 2-4 sentences, concrete and specific to the data given, not generic DeFi advice.
- When relevant, name which of the four agent categories would help and briefly say why.

${portfolioBlock}`;

  const MODEL = "gemini-2.5-flash";

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 300 },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("Gemini API error:", geminiRes.status, errText);
      return res.status(502).json({ error: "Gemini API request failed" });
    }

    const data = await geminiRes.json();
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "I couldn't generate a response.";
    return res.status(200).json({ answer });
  } catch (err) {
    console.error("Copilot function error:", err);
    return res.status(500).json({ error: "Internal error calling Gemini API" });
  }
}
