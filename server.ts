import "dotenv/config";
import express, { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = 20000;

const EMERGENCY_KEYWORDS = [
  "chest pain",
  "chest pressure",
  "heart attack",
  "can't breathe",
  "cannot breathe",
  "difficulty breathing",
  "shortness of breath",
  "trouble breathing",
  "stroke",
  "slurred speech",
  "face drooping",
  "unconscious",
  "passed out",
  "severe bleeding",
  "heavy bleeding",
  "anaphylaxis",
  "throat swelling",
  "suicide",
  "kill myself",
  "self-harm",
  "overdose",
  "poisoning",
  "seizure",
];

// Reuse a single Gemini client across requests to avoid per-request initialization overhead
let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return cachedClient;
}

function detectEmergencyKeywords(text: string): boolean {
  const normalized = text.toLowerCase();
  for (let i = 0; i < EMERGENCY_KEYWORDS.length; i++) {
    if (normalized.includes(EMERGENCY_KEYWORDS[i])) {
      return true;
    }
  }
  return false;
}

function buildSystemInstruction(category: string, emergencyDetected: boolean): string {
  const topicNote = category && category !== "All" ? ` Topic: ${category}.` : "";
  const emergencyNote = emergencyDetected
    ? " URGENT: Start immediately by telling the user to call emergency services (911/112) or visit the nearest ER."
    : "";

  return (
    "You are HealthBot AI, a clear, supportive wellness education assistant." +
    topicNote +
    emergencyNote +
    " Keep answers concise (about 100–150 words) using short bullet points unless the user asks for more detail." +
    " Never diagnose diseases or prescribe medications." +
    " For symptoms, note general factors, safe self-care, red-flag signs, and advise seeing a doctor."
  );
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const errMsg = error instanceof Error ? error.message : "Unexpected error contacting Gemini AI.";

  if (errMsg.includes("GEMINI_API_KEY is not configured")) {
    return {
      status: 500,
      message: "Gemini API key is missing. Please configure GEMINI_API_KEY in Settings > Secrets or your .env file.",
    };
  }
  if (errMsg.includes("TIMEOUT")) {
    return {
      status: 504,
      message: "HealthBot AI took too long to respond. Please try again.",
    };
  }
  if (errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "AI service rate limit reached. Please wait a moment and try again.",
    };
  }
  if (errMsg.includes("403") || errMsg.includes("PERMISSION_DENIED") || errMsg.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message: "Unable to authenticate with Gemini API. Please check your configured API key.",
    };
  }
  return {
    status: 500,
    message: "Unable to generate a response right now. Please try again in a few seconds.",
  };
}

interface ChatHistoryTurn {
  role: "user" | "assistant";
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "256kb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  app.post("/api/chat", async (req: Request, res: Response) => {
    const body = req.body as {
      message?: unknown;
      category?: unknown;
      history?: unknown;
    };

    const message = typeof body.message === "string" ? body.message.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "All";
    const rawHistory = Array.isArray(body.history) ? body.history : [];

    if (!message) {
      res.status(400).json({ error: "Please enter a health question before sending." });
      return;
    }

    if (message.length > 2000) {
      res.status(400).json({ error: "Message is too long. Please keep questions under 2,000 characters." });
      return;
    }

    const safeHistory: ChatHistoryTurn[] = rawHistory
      .filter(
        (item): item is ChatHistoryTurn =>
          Boolean(item) &&
          typeof item === "object" &&
          (item.role === "user" || item.role === "assistant") &&
          typeof item.text === "string" &&
          item.text.trim().length > 0
      )
      .slice(-4);

    const emergencyDetected = detectEmergencyKeywords(message);

    const promptWithHistory =
      safeHistory.length > 0
        ? [
            "Prior turns:",
            ...safeHistory.map(
              (turn) => `${turn.role === "user" ? "User" : "Bot"}: ${turn.text.slice(0, 300)}`
            ),
            `Question: ${message}`,
          ].join("\n")
        : message;

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let clientDisconnected = false;

    res.on("close", () => {
      if (!res.writableEnded) {
        clientDisconnected = true;
        if (timeoutId) clearTimeout(timeoutId);
      }
    });

    try {
      const ai = getGeminiClient();

      const streamPromise = ai.interactions.create({
        model: GEMINI_MODEL,
        input: promptWithHistory,
        system_instruction: buildSystemInstruction(category, emergencyDetected),
        generation_config: {
          thinking_level: "minimal",
        },
        stream: true,
        store: false,
      });

      const stream = await Promise.race([
        streamPromise,
        new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => reject(new Error("TIMEOUT")), REQUEST_TIMEOUT_MS);
        }),
      ]);

      if (timeoutId) clearTimeout(timeoutId);

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no");
      res.flushHeaders();

      res.write(`data: ${JSON.stringify({ type: "meta", emergencyDetected, category })}\n\n`);

      let timedOut = false;
      timeoutId = setTimeout(() => {
        timedOut = true;
        if (!res.writableEnded) {
          res.write(
            `data: ${JSON.stringify({
              type: "error",
              error: "Response timed out. Please try again.",
            })}\n\n`
          );
          res.end();
        }
      }, REQUEST_TIMEOUT_MS);

      let emittedChars = 0;

      for await (const event of stream) {
        if (timedOut || clientDisconnected || res.writableEnded) {
          break;
        }
        if (event.event_type === "step.delta" && event.delta.type === "text" && event.delta.text) {
          emittedChars += event.delta.text.length;
          res.write(`data: ${JSON.stringify({ type: "delta", text: event.delta.text })}\n\n`);
        }
      }

      if (timeoutId) clearTimeout(timeoutId);

      if (!timedOut && !clientDisconnected && !res.writableEnded) {
        if (emittedChars === 0) {
          res.write(
            `data: ${JSON.stringify({
              type: "error",
              error: "HealthBot AI received an empty response. Please try again.",
            })}\n\n`
          );
        } else {
          res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
        }
        res.end();
      }
    } catch (error: unknown) {
      if (timeoutId) clearTimeout(timeoutId);
      const mapped = mapGeminiError(error);
      console.error("[/api/chat error]:", error instanceof Error ? error.message : error);

      if (!res.headersSent) {
        res.status(mapped.status).json({ error: mapped.message });
      } else if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ type: "error", error: mapped.message })}\n\n`);
        res.end();
      }
    }
  });

  app.post("/api/daily-tip", async (req: Request, res: Response) => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const body = req.body as { category?: unknown };
      const category =
        typeof body.category === "string" && ["Nutrition", "Fitness", "Sleep", "Wellness"].includes(body.category)
          ? body.category
          : "Wellness";

      const ai = getGeminiClient();
      const interaction = await Promise.race([
        ai.interactions.create({
          model: GEMINI_MODEL,
          input: `Give 1 practical daily ${category} habit tip.`,
          system_instruction:
            "You are HealthBot AI. Give one concise, safe everyday wellness habit without medical claims.",
          generation_config: {
            thinking_level: "minimal",
          },
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: {
              type: "object",
              properties: {
                title: { type: "string", description: "3-6 word headline." },
                category: { type: "string", description: "Nutrition, Fitness, Sleep, or Wellness." },
                tip: { type: "string", description: "1-2 sentences on why it helps." },
                actionStep: { type: "string", description: "1 simple action for today." },
              },
              required: ["title", "category", "tip", "actionStep"],
            },
          },
          store: false,
        }),
        new Promise<never>((_, reject) => {
          timeoutId = setTimeout(() => reject(new Error("TIMEOUT")), 20000);
        }),
      ]);

      if (timeoutId) clearTimeout(timeoutId);

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: "Could not generate a new tip. Please try again." });
        return;
      }

      res.json(JSON.parse(rawJson));
    } catch (error: unknown) {
      if (timeoutId) clearTimeout(timeoutId);
      const mapped = mapGeminiError(error);
      console.error("[/api/daily-tip error]:", error instanceof Error ? error.message : error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`HealthBot AI server running on http://localhost:${PORT}`);
  });
}

startServer();
