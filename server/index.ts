// server/index.ts
// One container for Cloud Run: serves the built SPA (dist/) and proxies Gemini
// at /api/agent so the API key stays server-side. Run with: tsx server/index.ts
import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8080;
const FLASH = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const PRO = "gemini-3.1-pro"; // long-context (2M) / deepest reasoning only

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("[server] GEMINI_API_KEY not set. /api/agent will return 503.");
}
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const app = express();
app.use(express.json({ limit: "1mb" }));

app.get("/healthz", (_req, res) => res.json({ ok: true }));

// The agentic endpoint. Always returns { data } as parsed JSON, or { error }.
app.post("/api/agent", async (req, res) => {
  if (!ai) return res.status(503).json({ error: "Model unavailable: GEMINI_API_KEY missing" });

  const { task, input, schemaHint, system, heavy } = req.body ?? {};
  if (!task || !schemaHint) return res.status(400).json({ error: "task and schemaHint are required" });

  const prompt = [
    system ? `SYSTEM: ${system}` : "",
    `TASK: ${task}`,
    `Return ONLY valid JSON matching this shape: ${schemaHint}`,
    `INPUT:\n${typeof input === "string" ? input : JSON.stringify(input, null, 2)}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    const response = await ai.models.generateContent({
      model: heavy ? PRO : FLASH,
      contents: prompt,
      // Gemini 3.x: temperature/top_p/top_k no longer recommended. Tune via
      // thinkingConfig.thinkingLevel ("minimal" | "low" | "medium" | "high") if needed.
      config: { responseMimeType: "application/json" },
    });
    const text = response.text ?? "";
    const data = JSON.parse(text); // structured output → safe parse
    return res.json({ data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown model error";
    return res.status(502).json({ error: message });
  }
});

// Serve the Vite build. SPA fallback so client routes work on refresh.
// NOTE: bare "*" breaks on Express 5 (path-to-regexp v6+). Use a RegExp instead
// so this works on both Express 4 and 5.
const dist = path.resolve(__dirname, "../dist");
app.use(express.static(dist));
app.get(/.*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));

app.listen(PORT, () => console.log(`[server] listening on :${PORT} (model ${FLASH})`));
