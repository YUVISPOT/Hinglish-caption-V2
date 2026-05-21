import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Set up server-side Gemini client as instructed in the gemini-api skill
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is required");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// Handle large base64 payloads for audio uploading
app.use(express.json({ limit: "500mb" }));
app.use(express.urlencoded({ limit: "500mb", extended: true }));

// Define API routes first
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Endpoint 1: Transcribe Audio directly into Hinglish Captions
app.post("/api/transcribe", async (req, res) => {
  try {
    const { audio, mimeType, style = "urban" } = req.body;
    if (!audio) {
      return res.status(400).json({ error: "Missing 'audio' base64 data" });
    }

    const ai = getGeminiClient();

    let styleInstruction = "";
    if (style === "sanskari") {
      styleInstruction = "Use Formal & Polite Hinglish (pure Roman transliteration, respectful tone, traditional Hindi sentence structure with professional English vocabulary interspersed).";
    } else if (style === "tapori") {
      styleInstruction = "Use Street & Tapori Hinglish slang (highly casual, fast, colloquial Indian street expressions like 'arrey yaar', 'mast', 'bawa', 'gazab scene hai', punchy tone).";
    } else {
      styleInstruction = "Use Urban & Creator Hinglish (the style of popular tech & lifestyle content creators; naturally mixing modern keywords like 'react', 'web-app', 'vibe', 'design' with clean and active Hindi phrases).";
    }

    const prompt = `Transcribe the attached audio file.
CRITICAL MANDATE: Transcribe the audio strictly WORD-FOR-WORD. Do NOT translate Hindi/Urdu/Hinglish words to English (e.g., if the speaker says "tamatar", you MUST write "tamatar" in Romanized English script, NOT "tomato". If the speaker says "pake hue", you MUST write "pake hue", NOT "ripened"). You are only allowed to write English words if the speaker actually spoke those exact English words.
Transcribe exactly what they said, keeping the original spoken language and vocabulary 100% intact, only transliterating any native Indian words into clean Roman script so it reads as exactly what was spoken. Do not paraphrase, summarize, or translate nouns/concepts.

Make sure to segment the speech into short, readable phrases suitable for vertical videos (TikTok/Instagram Reels/YouTube Shorts).
Each segment must be between 1 to 3.5 seconds in duration.

CRITICAL Style Preference: ${styleInstruction}

Return a valid JSON array of objects matching the CaptionSegment format.
Do NOT include any markdown code wrappers around the JSON; output ONLY the raw JSON.
Example JSON Structure:
[
  { "id": "1", "start": 0.0, "end": 2.3, "text": "What's up public? Aaj hum seekhenge React code karna!" },
  { "id": "2", "start": 2.4, "end": 5.0, "text": "Ye tutorial bahut hi simple aur helpful hone wala hai." }
]`;

    const audioPart = {
      inlineData: {
        mimeType: mimeType || "audio/mp3",
        data: audio,
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [audioPart, { text: prompt }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "Sequential id starting from 1" },
              start: { type: Type.NUMBER, description: "Start time of this caption block in seconds" },
              end: { type: Type.NUMBER, description: "End time of this caption block in seconds" },
              text: { type: Type.STRING, description: "Subtitled caption text translated into Hinglish" },
            },
            required: ["id", "start", "end", "text"],
          },
        },
      },
    });

    const text = response.text?.trim() || "[]";
    const parsed = JSON.parse(text);
    res.json({ segments: parsed });
  } catch (error: any) {
    console.error("Transcribing failed:", error);
    res.status(500).json({ error: error.message || "Failed to transcribe audio" });
  }
});

// Endpoint 2: Translate English Subtitles / Lines into Hinglish
app.post("/api/translate-subtitle", async (req, res) => {
  try {
    const { segments, style = "urban" } = req.body;
    if (!segments || !Array.isArray(segments)) {
      return res.status(400).json({ error: "Missing or invalid 'segments' array" });
    }

    const ai = getGeminiClient();

    let styleInstruction = "";
    if (style === "sanskari") {
      styleInstruction = "Use Formal & Polite Hinglish (pure Roman transliteration, high-class polite terms, traditional phrasing with standard technical words).";
    } else if (style === "tapori") {
      styleInstruction = "Use Street & Tapori Hinglish slang (extremely casual, filled with street expressions, energetic punchy phrasing).";
    } else {
      styleInstruction = "Use Urban & Creator Hinglish (natural millennial/Gen Z content creator style; uses clean English words embedded in smooth Hindi sentence structures).";
    }

    const prompt = `You are a specialist video subtitle editor. Translate the following video caption segments into highly creative and natural Hinglish (using Roman/English alphabet, NOT Devanagari script).
Keep the IDs, starts, and ends exactly the same. Only translate the text.
The length of the Hinglish text should match the timing boundaries well so it is easy to read in that duration.

Style requirement: ${styleInstruction}

Input JSON segments to translate:
${JSON.stringify(segments)}

Return a valid JSON array of objects matching the same keys (id, start, end, text). Do not output markdown code blocks.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              start: { type: Type.NUMBER },
              end: { type: Type.NUMBER },
              text: { type: Type.STRING },
            },
            required: ["id", "start", "end", "text"],
          },
        },
      },
    });

    const text = response.text?.trim() || "[]";
    const parsed = JSON.parse(text);
    res.json({ segments: parsed });
  } catch (error: any) {
    console.error("Translate subtitles failed:", error);
    res.status(500).json({ error: error.message || "Failed to translate subtitles" });
  }
});

// Endpoint 3: Translate Plain Text into Hinglish Blocks
app.post("/api/translate-text", async (req, res) => {
  try {
    const { text, style = "urban" } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Missing 'text' to translate" });
    }

    const ai = getGeminiClient();

    let styleInstruction = "";
    if (style === "sanskari") {
      styleInstruction = "Formal, polite Hinglish. Respectful words.";
    } else if (style === "tapori") {
      styleInstruction = "Extremely casual tapori slang, high energy, lots of local vibe.";
    } else {
      styleInstruction = "Urban creator vibe (modern mixed seamlessly with English terms).";
    }

    const prompt = `Take this English paragraph and segment it into sequential subtitle lines.
Translate each line into highly engaging Hinglish (Hindi written in modern Roman script mixed with English).
The timestamps (start and end in seconds) must be sequentially generated assuming the normal speaking pace of 130 words per minute.

Input Text:
"${text}"

Apply Style: ${styleInstruction}

Return a valid JSON array matching the CaptionSegment pattern.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              start: { type: Type.NUMBER },
              end: { type: Type.NUMBER },
              text: { type: Type.STRING },
            },
            required: ["id", "start", "end", "text"],
          },
        },
      },
    });

    const resultText = response.text?.trim() || "[]";
    const parsed = JSON.parse(resultText);
    res.json({ segments: parsed });
  } catch (error: any) {
    console.error("Translate text failed:", error);
    res.status(500).json({ error: error.message || "Failed to translate text" });
  }
});

// Endpoint 4: Get AI-Generated Social Post Options
app.post("/api/generate-social", async (req, res) => {
  try {
    const { segments } = req.body;
    if (!segments || !Array.isArray(segments)) {
      return res.status(400).json({ error: "Missing or invalid 'segments'" });
    }

    const transcript = segments.map(s => s.text).join(" ");
    const ai = getGeminiClient();

    const prompt = `You are a social media copywriter specializing in Hinglish.
Analyze the video transcript:
"${transcript}"

Generate:
1. Two high-converting Hooks/Titles (in Hinglish).
2. A short paragraph summarizing the video (in English, for reference).
3. A complete, high-vibe social media caption (Post Description) in Hinglish. Fill it with engaging bullet points and relevant emojis to maximize engagement.
4. A list of 4-6 specific Hinglish/Indian creator hashtags.

Return a valid JSON object matching the requested schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hooks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of 2 catchy Hinglish hook titles"
            },
            summary: {
              type: Type.STRING,
              description: "Brief visual summary in English"
            },
            description: {
              type: Type.STRING,
              description: "The main post copy written beautifully in Hinglish with bullet points and emojis"
            },
            hashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Reel hashtags like #code, #vibe, etc."
            }
          },
          required: ["hooks", "summary", "description", "hashtags"]
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Social gen failed:", error);
    res.status(500).json({ error: error.message || "Failed to generate social details" });
  }
});

// Endpoint 5: Add emojis based on auto-detected emotions from caption text context
app.post("/api/add-emojis", async (req, res) => {
  try {
    const { segments } = req.body;
    if (!segments || !Array.isArray(segments)) {
      return res.status(400).json({ error: "Missing or invalid 'segments' array" });
    }

    const ai = getGeminiClient();

    const prompt = `You are an expert social content creator and emotion detector.
Add highly expressive, contextual emojis at the beginning, inside, or end of the words/sentences of the following video subtitle segments.
Analyze the emotion (excitation, shock, sarcasm, humor, focus, sadness, anger, tech tutorials etc.) of each segment's textual context and place highly relevant modern emojis (like 🔥, 🚀, 😱, 🤫, 👀, 💯, 🤣, 📈, 🔮) naturally inside or around the words of that segment.
CRITICAL MANDATES:
- Do NOT change the word order, language, transliteration, or timestamps!
- Only add 1 or 2 relevant modern emojis per caption block.
- Keep the caption text format completely intact.

Input JSON segments to decorate:
${JSON.stringify(segments)}

Return a valid JSON array of objects with the exact same keys (id, start, end, text). Do not output markdown-style code blocks.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              start: { type: Type.NUMBER },
              end: { type: Type.NUMBER },
              text: { type: Type.STRING },
            },
            required: ["id", "start", "end", "text"],
          },
        },
      },
    });

    const text = response.text?.trim() || "[]";
    const parsed = JSON.parse(text);
    res.json({ segments: parsed });
  } catch (error: any) {
    console.error("Auto emoji infusion failed:", error);
    res.status(500).json({ error: error.message || "Failed to infuse emotional emojis" });
  }
});

async function bootstrap() {
  // Mount Vite middleware for development or serve custom static build in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Start Server
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on port ${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to bootstrap server:", err);
});
