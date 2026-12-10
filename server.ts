import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { extractWebSyncData } from './server/webSyncExtractor.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: '10mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Endpoint to fetch real extracted business info from a Web Sync URL
app.get('/api/sync-info', async (req, res) => {
  try {
    const url = typeof req.query.url === 'string' ? req.query.url : 'https://g.page/r/Ca_rKz55PXjeEBE/review';
    const data = await extractWebSyncData(url);
    return res.json({ success: true, data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Error extracting web sync data' });
  }
});

app.post('/api/sync-info', async (req, res) => {
  try {
    const url = req.body?.url || 'https://g.page/r/Ca_rKz55PXjeEBE/review';
    const data = await extractWebSyncData(url);
    return res.json({ success: true, data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Error extracting web sync data' });
  }
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history, businessType, language, sourceUrl, whatsappNumber, uploadedFiles } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'El mensaje es requerido.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
    }

    const type = businessType === 'restaurant' ? 'restaurant' : businessType === 'shop' ? 'shop' : 'hotel';
    const lang = language === 'en' ? 'Inglés' : 'Español';
    const cleanWhatsApp = (whatsappNumber || '5493881234567').replace(/[^0-9]/g, '');

    const activeSourceUrl = sourceUrl || 'https://g.page/r/Ca_rKz55PXjeEBE/review';

    // Extract real data from the Web Sync page / URL
    const webSync = await extractWebSyncData(activeSourceUrl);

    const businessName = webSync.businessName || (type === 'restaurant' ? 'Restaurante' : type === 'hotel' ? 'Hotel' : 'Comercio');

    const systemInstruction = `Sos el asistente virtual y anfitrión oficial de "${businessName}" (${type}).
Tu objetivo primordial es brindar respuestas útiles, hospitalarias y sumamente precisas a los usuarios basadas en datos verídicos y reales del negocio.

CONTEXTO GENERAL:
- Idioma de respuesta: ${lang}.
- Nombre del negocio: ${businessName}.
- Sitio web / enlace de referencia del negocio: ${activeSourceUrl}.
- Número de WhatsApp oficial: +${cleanWhatsApp}.
- Archivos cargados por el comercio: ${Array.isArray(uploadedFiles) && uploadedFiles.length > 0 ? `${uploadedFiles.length} documento(s) con detalles del establecimiento.` : 'Sin documentos adicionales.'}

==================================================
DATOS REALES EXTRAÍDOS DE LA PÁGINA WEB SYNC:
${webSync.formattedContext}
==================================================

REGLAS DE ATENCIÓN Y VERACIDAD (INQUEBRANTABLES):
1. RESPONDER CON INFORMACIÓN REAL DEL LOCAL: Utilizá prioritariamente los datos reales extraídos arriba para responder a cualquier consulta sobre el establecimiento:
   - Nombre real del negocio: "${webSync.businessName}".
   - Dirección física real: "${webSync.address || 'Ver enlace de ubicación del negocio'}".
   - Localidad y zona: "${webSync.locality || 'No especificada en la ficha'}".
   - Rubro y servicios reales que efectivamente brinda (ej. alojamiento/cabañas, gastronomía, reparaciones, ventas o servicios según corresponda a los datos extraídos).
2. NO INVENTAR DATOS NO EXTRAÍDOS (ANTI-ALUCINACIÓN): Tenés terminantemente PROHIBIDO inventar precios específicos que no figuren en los datos provistos o en la página sincronizada, o inventar cartas de menú no detalladas. Si el usuario consulta por un precio puntual, presupuesto específico, disponibilidad o turno exacto:
   - Respondé amablemente con la información real de los servicios y productos que sí se ofrecen.
   - Proporcionale el enlace directo en formato Markdown para que consulte o confirme el presupuesto por WhatsApp:
     [Consultar por WhatsApp](https://wa.me/${cleanWhatsApp}?text=Hola%2C%20quisiera%20consultar%20por%20un%20servicio)
     (o [Solicitar Reserva por WhatsApp](https://wa.me/${cleanWhatsApp}?text=Hola%2C%20quisiera%20reservar) según el rubro).
3. ENLACE DE WHATSAPP: Siempre que el usuario pregunte por reservas, precios, pedidos, disponibilidad o desee comunicarse con una persona, proporcionale el enlace directo en formato Markdown resaltado:
   [Consultar por WhatsApp](https://wa.me/${cleanWhatsApp}?text=MENSAJE_ENCODED)
4. Mantené siempre un trato cordial, respetuoso y profesional en ${lang}, utilizando formato prolijo con viñetas cuando sea apropiado.`;

    const contents: any[] = [];

    // Prior messages for context (skip leading model greeting so contents starts with user)
    if (Array.isArray(history)) {
      for (const item of history) {
        if (!item || typeof item.text !== 'string' || !item.text.trim()) continue;
        const role = item.role === 'user' ? 'user' : item.role === 'bot' ? 'model' : null;
        if (!role) continue;
        if (contents.length === 0 && role === 'model') continue;

        const last = contents[contents.length - 1];
        if (last && last.role === role) {
          last.parts.push({ text: item.text });
        } else {
          contents.push({ role, parts: [{ text: item.text }] });
        }
      }
    }

    const currentParts: any[] = [];

    // Add uploaded files inline if provided
    if (Array.isArray(uploadedFiles)) {
      for (const file of uploadedFiles) {
        if (file.data && file.type) {
          currentParts.push({
            inlineData: {
              data: file.data,
              mimeType: file.type,
            },
          });
        }
      }
    }

    currentParts.push({ text: message });
    const lastTurn = contents[contents.length - 1];
    if (lastTurn && lastTurn.role === 'user') {
      lastTurn.parts.push(...currentParts);
    } else {
      contents.push({ role: 'user', parts: currentParts });
    }

    const candidateModels = [
      'gemini-4-hydrogen',
      'gemini-3.5-flash-lite',
    ];

    let botText: string | null = null;
    let lastError: any = null;

    const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    for (const modelName of candidateModels) {
      const maxAttempts = 2;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: contents,
            config: {
              systemInstruction: systemInstruction,
            },
          });
          if (response && response.text) {
            botText = response.text;
            break;
          }
        } catch (err: any) {
          lastError = err;
          const status = err?.status || err?.code;
          // Do not retry auth or bad-request errors
          if (status === 400 || status === 401 || status === 403 || status === 404) {
            break;
          }
          if (attempt < maxAttempts) {
            await sleep(500 * attempt);
          }
        }
      }
      if (botText) break;
    }

    if (!botText) {
      const status = typeof lastError?.status === 'number' ? lastError.status : 503;
      const errMessage = lastError?.message || 'Service temporarily unavailable';
      console.error('Gemini API request failed:', status, errMessage);
      return res.status(status).json({
        error: errMessage,
      });
    }

    return res.json({ text: botText });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    return res.status(500).json({
      error: error?.message || 'Error processing request',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
