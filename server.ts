import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const UPLOADS_DIR = process.env.VERCEL
  ? path.join('/tmp', 'vidya-prime-uploads')
  : path.resolve(__dirname, 'public', 'uploads');

try {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
} catch {
  // Ignore if filesystem is read-only outside /tmp
}

interface FirebaseConfigFile {
  apiKey?: string;
}

let firebaseWebApiKey = '';
try {
  const rawConfig = fs.readFileSync(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf8');
  const parsedConfig = JSON.parse(rawConfig) as FirebaseConfigFile;
  firebaseWebApiKey = parsedConfig.apiKey ?? '';
} catch {
  firebaseWebApiKey = '';
}

function getGenAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function verifyFirebaseBearerToken(req: express.Request): Promise<{ uid: string; email?: string } | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || !firebaseWebApiKey) {
    return null;
  }

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as { users?: Array<{ localId?: string; email?: string }> };
    const user = data.users?.[0];
    if (!user?.localId) return null;
    return { uid: user.localId, email: user.email };
  } catch {
    return null;
  }
}

function parseApiError(error: unknown): { status: number; message: string; requiresPaidKey: boolean } {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const lower = rawMessage.toLowerCase();
  const isQuotaOrPaid =
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('billing') ||
    lower.includes('paid');
  const isAuth = lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key_invalid');

  if (isQuotaOrPaid) {
    return {
      status: 429,
      message:
        'This AI media model requires a billing-enabled API key or higher quota. Please select a paid Gemini API key in Settings > Secrets.',
      requiresPaidKey: true,
    };
  }
  if (isAuth) {
    return {
      status: 403,
      message:
        'Gemini API key permission denied or invalid. Please verify your GEMINI_API_KEY in Settings > Secrets.',
      requiresPaidKey: true,
    };
  }
  return {
    status: 500,
    message: rawMessage || 'AI service error occurred.',
    requiresPaidKey: false,
  };
}

const ALLOWED_MEDIA_MIME: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

export function createExpressApp() {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const corsMiddleware: express.RequestHandler = (req, res, next) => {
    const requestOrigin = req.headers.origin;
    if (allowedOrigins.length > 0) {
      if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
        res.setHeader('Access-Control-Allow-Origin', requestOrigin);
        res.setHeader('Vary', 'Origin');
      }
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '86400');

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    return next();
  };

  app.use('/api', corsMiddleware);
  app.use('/uploads', corsMiddleware);

  app.use(express.json({ limit: '25mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'vidya-prime', timestamp: new Date().toISOString() });
  });

  // Upload photo/video binary securely to /public/uploads
  app.post('/api/media/upload', async (req, res) => {
    const authUser = await verifyFirebaseBearerToken(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Authentication required to upload media.' });
    }

    const { mimeType, base64Data } = req.body as {
      mimeType?: string;
      base64Data?: string;
    };

    if (!mimeType || !base64Data || typeof mimeType !== 'string' || typeof base64Data !== 'string') {
      return res.status(400).json({ error: 'Missing valid mimeType or base64Data.' });
    }

    const ext = ALLOWED_MEDIA_MIME[mimeType.toLowerCase()];
    if (!ext) {
      return res.status(400).json({ error: `Unsupported media format: ${mimeType}` });
    }

    const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > 20 * 1024 * 1024) {
      return res.status(400).json({ error: 'File must be between 1 byte and 20 MB.' });
    }

    const filename = `media-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const targetPath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(targetPath, buffer);

    return res.json({
      mediaUrl: `/uploads/${filename}`,
      sizeBytes: buffer.byteLength,
    });
  });

  // AI Caption & Description generator using gemini-4-hydrogen
  app.post('/api/gallery/caption', async (req, res) => {
    const authUser = await verifyFirebaseBearerToken(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const ai = getGenAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
      });
    }

    const { title, eventName, eventCategory, className, eventDate, mediaType, imageBase64, imageMimeType } =
      req.body as {
        title?: string;
        eventName?: string;
        eventCategory?: string;
        className?: string;
        eventDate?: string;
        mediaType?: string;
        imageBase64?: string;
        imageMimeType?: string;
      };

    try {
      const textPrompt = `Generate a warm, joyful school gallery caption (1 concise sentence, max 140 chars) and an engaging event description (2-3 sentences) for Vidya Prime School.
Details:
- Title: ${title || 'School Celebration'}
- Event Name: ${eventName || 'School Event'}
- Category: ${eventCategory || 'Celebration'}
- Class: ${className || 'All Classes'}
- Date: ${eventDate || '2026-12-05'}
- Media Type: ${mediaType || 'image'}
Keep it positive, school-appropriate, and specific to the event.`;

      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (imageBase64 && imageMimeType && imageMimeType.startsWith('image/')) {
        const cleanData = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
        parts.push({
          inlineData: {
            mimeType: imageMimeType,
            data: cleanData,
          },
        });
      }
      parts.push({ text: textPrompt });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              caption: { type: Type.STRING, description: 'Short photo/video caption (max 140 characters).' },
              aiDescription: {
                type: Type.STRING,
                description: 'Detailed 2-3 sentence event highlight description.',
              },
            },
            required: ['caption', 'aiDescription'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        caption?: string;
        aiDescription?: string;
      };

      return res.json({
        caption: parsed.caption || `${eventName || 'Vidya Prime'} highlight moment.`,
        aiDescription:
          parsed.aiDescription ||
          `Captured during ${eventName || 'school celebration'} for ${className || 'All Classes'}.`,
      });
    } catch (error) {
      const parsedErr = parseApiError(error);
      return res.status(parsedErr.status).json({
        error: parsedErr.message,
        requiresPaidKey: parsedErr.requiresPaidKey,
      });
    }
  });

  // AI Image Poster / Event Photo Generation using gemini-3.1-flash-lite-image
  app.post('/api/gallery/generate-image', async (req, res) => {
    const authUser = await verifyFirebaseBearerToken(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const ai = getGenAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
      });
    }

    const { prompt, eventName, eventCategory, className } = req.body as {
      prompt?: string;
      eventName?: string;
      eventCategory?: string;
      className?: string;
    };

    if (!prompt?.trim()) {
      return res.status(400).json({ error: 'Prompt is required for AI image generation.' });
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.1-flash-lite-image',
        input: `Create a vibrant, uplifting school event photograph/poster for Vidya Prime School (${eventCategory || 'Celebration'} - ${eventName || 'School Event'}, ${className || 'All Classes'}): ${prompt.trim()}. Bright natural lighting, joyful student campus atmosphere, no text overlay.`,
        response_modalities: ['image', 'text'],
        generation_config: {
          image_config: {
            aspect_ratio: '16:9',
            image_size: '1K',
          },
        },
      });

      let base64Image = '';
      let mimeType = 'image/png';
      if (interaction.output_image?.data) {
        base64Image = interaction.output_image.data;
        mimeType = interaction.output_image.mime_type || 'image/png';
      } else {
        for (const step of interaction.steps ?? []) {
          if (step.type === 'model_output') {
            const img = step.content?.find((c) => c.type === 'image');
            if (img && img.data) {
              base64Image = img.data;
              mimeType = img.mime_type || 'image/png';
            }
          }
        }
      }

      if (!base64Image) {
        return res.status(502).json({ error: 'AI did not return an image. Please refine your prompt.' });
      }

      const ext = ALLOWED_MEDIA_MIME[mimeType.toLowerCase()] || 'png';
      const filename = `ai-img-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      fs.writeFileSync(path.join(UPLOADS_DIR, filename), Buffer.from(base64Image, 'base64'));

      return res.json({
        mediaUrl: `/uploads/${filename}`,
        mimeType,
      });
    } catch (error) {
      const parsedErr = parseApiError(error);
      return res.status(parsedErr.status).json({
        error: parsedErr.message,
        requiresPaidKey: parsedErr.requiresPaidKey,
      });
    }
  });

  // AI School Event Video Generation using gemini-omni-1.2-flash (Interactions API)
  app.post('/api/gallery/generate-video', async (req, res) => {
    const authUser = await verifyFirebaseBearerToken(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const ai = getGenAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
      });
    }

    const { prompt, eventName, eventCategory, className, aspectRatio } = req.body as {
      prompt?: string;
      eventName?: string;
      eventCategory?: string;
      className?: string;
      aspectRatio?: '16:9' | '9:16';
    };

    if (!prompt?.trim()) {
      return res.status(400).json({ error: 'Video prompt is required.' });
    }

    try {
      const interaction = await ai.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          input: `Cinematic, inspiring highlight reel clip for Vidya Prime School (${eventCategory || 'Annual Function'} - ${eventName || 'School Celebration'}, ${className || 'All Classes'}): ${prompt.trim()}. Warm daylight, joyful school spirit, smooth camera motion.`,
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: aspectRatio === '9:16' ? '9:16' : '16:9',
            duration: '6s',
            resolution: '720p',
          },
        },
        { timeout: 300000 }
      );

      const videoPart = interaction.output_video;
      if (!videoPart?.data) {
        return res.status(502).json({ error: 'AI video generation returned no video output.' });
      }

      const filename = `ai-vid-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.mp4`;
      fs.writeFileSync(path.join(UPLOADS_DIR, filename), Buffer.from(videoPart.data, 'base64'));

      return res.json({
        mediaUrl: `/uploads/${filename}`,
        mimeType: videoPart.mime_type || 'video/mp4',
      });
    } catch (error) {
      const parsedErr = parseApiError(error);
      return res.status(parsedErr.status).json({
        error: parsedErr.message,
        requiresPaidKey: parsedErr.requiresPaidKey,
      });
    }
  });

  // Multilingual AI School Assistant (Marathi, Hindi, English) grounded in actual school data
  app.post('/api/assistant', async (req, res) => {
    const authUser = await verifyFirebaseBearerToken(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Authentication required to use the AI School Assistant.' });
    }

    const ai = getGenAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.',
      });
    }

    const { message, language, history, schoolContext } = req.body as {
      message?: string;
      language?: 'auto' | 'en' | 'hi' | 'mr';
      history?: Array<{ role: 'user' | 'model'; text: string }>;
      schoolContext?: Record<string, unknown>;
    };

    if (!message?.trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const languageDirective =
      language === 'mr'
        ? 'Respond ONLY in fluent, natural Marathi (मराठी, Devanagari script).'
        : language === 'hi'
        ? 'Respond ONLY in fluent, natural Hindi (हिन्दी, Devanagari script).'
        : language === 'en'
        ? 'Respond in clear, polite English.'
        : 'Detect the user language automatically (Marathi, Hindi, or English) and respond fluently in the exact same language and script.';

    const systemInstruction = `You are Vidya Prime AI School Assistant for Vidya Prime School (Pune campus).
${languageDirective}

Rules:
1. Answer strictly based on the LIVE VERIFIED SCHOOL DATA provided below. Never invent grades, fees, dates, or student records not present in the context.
2. If the user asks about a student's fees, attendance, or exam marks that are NOT in their authorized context (e.g., parent/student scope restriction), politely explain that they can only view records for their authorized account.
3. Keep answers structured, concise, warm, and helpful for parents, students, teachers, and school administrators.
4. Standard School Timings:
   - Morning Assembly & Classes (Mon–Fri): 08:00 AM to 02:30 PM (Gate opens 07:40 AM)
   - Saturday Half-Day / Activities: 08:00 AM to 12:30 PM
   - School Office & Fee Counter: 08:30 AM to 03:30 PM (Mon–Sat)

LIVE SCHOOL DATA CONTEXT (JSON):
${JSON.stringify(schoolContext ?? {}, null, 2)}`;

    try {
      const formattedHistory = (history ?? [])
        .slice(-8)
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
        .join('\n');

      const prompt = formattedHistory
        ? `Previous conversation:\n${formattedHistory}\n\nCurrent question: ${message.trim()}`
        : message.trim();

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      return res.json({
        reply: response.text ?? 'I could not generate a response right now. Please try again.',
      });
    } catch (error) {
      const parsedErr = parseApiError(error);
      return res.status(parsedErr.status).json({
        error: parsedErr.message,
        requiresPaidKey: parsedErr.requiresPaidKey,
      });
    }
  });

  return app;
}

async function startServer() {
  const app = createExpressApp();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        return next();
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vidya Prime server running at http://0.0.0.0:${PORT}`);
  });
}

const isDirectEntry =
  !process.env.VERCEL &&
  typeof process.argv[1] === 'string' &&
  path.resolve(process.argv[1]) === __filename;

if (isDirectEntry) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
