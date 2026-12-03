import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const VALID_TTS_LANGS = new Set(['kn', 'ta', 'te', 'ml', 'hi', 'en']);
const MAX_JSON_BODY_BYTES = 5 * 1024 * 1024; // 5MB for PhonePe QR image uploads

function normalizeTtsLang(raw: string | null): string {
  if (!raw) return 'en';
  const base = raw.trim().toLowerCase().split('-')[0];
  if (base === 'kanglish') return 'en';
  return VALID_TTS_LANGS.has(base) ? base : 'en';
}

interface LocalDbSchema {
  account: {
    ownerName: string;
    businessName: string;
    role: 'farmer' | 'retail' | 'wholesaler';
    phone: string;
    location: string;
    gstin: string;
    upiId: string;
    upiPayeeName: string;
    phonePeQrDataUrl: string;
    qrMode: 'dynamic_upi' | 'uploaded_qr';
    defaultAlertLeadHours: number;
  };
  bills: Array<Record<string, unknown> & { id: string }>;
  harvestReminders: Array<Record<string, unknown> & { id: string }>;
  ledger: Record<string, unknown> | null;
  updatedAt: string;
}

function createDefaultDb(): LocalDbSchema {
  const now = new Date();
  const harvestDate = new Date(now.getTime() + 2 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const sowingDate = new Date(now.getTime() - 63 * 24 * 3600 * 1000).toISOString().slice(0, 10);

  return {
    account: {
      ownerName: 'Manjunath Reddy',
      businessName: 'Bhoomi Shakti Farm & Agro Mart',
      role: 'farmer',
      phone: '98450-12345',
      location: 'Kolar / Bangarapet, Karnataka',
      gstin: '',
      upiId: 'bhoomishakti@ybl',
      upiPayeeName: 'Bhoomi Shakti Farm',
      phonePeQrDataUrl: '',
      qrMode: 'dynamic_upi',
      defaultAlertLeadHours: 12,
    },
    bills: [
      {
        id: 'bill-seed-1',
        billNo: 'BSV-2026-101',
        billType: 'Farm Direct Sale',
        customerName: 'Suresh Fresh Mart',
        customerPhone: '98801-55442',
        items: [
          { id: 'li-1', item: 'Tomato (Hybrid A-Grade)', quantity: 25, unit: 'Kg', rate: 40 },
          { id: 'li-2', item: 'Onion (Bellary Red)', quantity: 10, unit: 'Kg', rate: 38 },
        ],
        subtotal: 1380,
        discount: 0,
        transport: 50,
        gstPct: 0,
        gstAmount: 0,
        grandTotal: 1430,
        upiUri: 'upi://pay?pa=bhoomishakti@ybl&pn=Bhoomi%20Shakti%20Farm&am=1430&tn=BSV-2026-101&cu=INR',
        qrModeUsed: 'dynamic_upi',
        paymentStatus: 'Paid via UPI',
        paidAt: new Date(now.getTime() - 3600 * 1000).toISOString(),
        createdAt: new Date(now.getTime() - 3600 * 1000 * 2).toISOString(),
      },
    ],
    harvestReminders: [
      {
        id: 'harv-seed-1',
        crop: 'Tomato',
        maturityDays: 65,
        plotName: 'Plot A — Drip Block 1',
        areaAcres: 1.5,
        location: 'Bangarapet, Kolar',
        sowingDate,
        harvestDate,
        notifyTime: '06:00',
        cadence: 'one_day_before',
        channelBrowserPush: true,
        channelVoiceAlert: true,
        channelInAppBell: true,
        status: 'scheduled',
        createdAt: now.toISOString(),
      },
    ],
    ledger: null,
    updatedAt: now.toISOString(),
  };
}

function ensureDbFile(dbPath: string): LocalDbSchema {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(dbPath)) {
    const initial = createDefaultDb();
    fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(raw) as LocalDbSchema;
  } catch {
    const fallback = createDefaultDb();
    fs.writeFileSync(dbPath, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function writeDbFile(dbPath: string, db: LocalDbSchema): void {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  db.updatedAt = new Date().toISOString();
  const nextJson = JSON.stringify(db, null, 2);
  fs.writeFileSync(dbPath, nextJson, 'utf8');
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  const body = JSON.stringify(data);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.end(body);
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let totalBytes = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_JSON_BODY_BYTES) {
        reject(new Error('Payload exceeds 5MB limit'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8').trim();
        resolve(text ? (JSON.parse(text) as Record<string, unknown>) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', (err) => reject(err));
  });
}

function bsVaaniServerPlugin(): Plugin {
  return {
    name: 'bs-vaani-local-backend-and-tts',
    configureServer(server) {
      const dbPath = path.resolve(process.cwd(), 'data', 'db.json');
      // Auto-create data/db.json on server startup
      ensureDbFile(dbPath);

      // 1. Regional TTS Proxy: GET /api/tts?lang=kn&text=...
      server.middlewares.use('/api/tts', async (req, res) => {
        try {
          if (req.method === 'OPTIONS') {
            res.statusCode = 204;
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
            res.end();
            return;
          }

          const url = new URL(req.url ?? '', 'http://localhost');
          const text = (url.searchParams.get('text') ?? '').trim();
          const lang = normalizeTtsLang(url.searchParams.get('lang'));

          if (!text) {
            sendJson(res, 400, { error: 'Missing text parameter' });
            return;
          }

          const safeChunk = Array.from(text).slice(0, 190).join('');
          const upstreamUrl =
            `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob` +
            `&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(safeChunk)}`;

          const upstream = await fetch(upstreamUrl, {
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
              Referer: 'https://translate.google.com/',
              Accept: 'audio/mpeg,audio/*;q=0.9,*/*;q=0.8',
            },
          });

          if (!upstream.ok) {
            console.error(`[BS Vaani /api/tts] Upstream HTTP ${upstream.status} (lang=${lang})`);
            sendJson(res, 502, { error: `Upstream TTS HTTP ${upstream.status}` });
            return;
          }

          const audioBuffer = Buffer.from(await upstream.arrayBuffer());
          if (audioBuffer.length === 0) {
            sendJson(res, 502, { error: 'Empty audio buffer from upstream TTS' });
            return;
          }

          res.statusCode = 200;
          res.setHeader('Content-Type', 'audio/mpeg');
          res.setHeader('Content-Length', String(audioBuffer.length));
          res.setHeader('Cache-Control', 'public, max-age=3600');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.end(audioBuffer);
        } catch (err) {
          const message = err instanceof Error ? err.message : 'TTS proxy error';
          console.error('[BS Vaani /api/tts] Exception:', message);
          sendJson(res, 502, { error: message });
        }
      });

      // 2. Local JSON File REST Backend (/api/state, /api/account, /api/bills, /api/harvest-reminders, /api/ledger)
      server.middlewares.use('/api', async (req, res, next) => {
        const rawUrl = req.url ?? '';
        const pathname = rawUrl.split('?')[0];
        const method = (req.method ?? 'GET').toUpperCase();

        if (pathname.startsWith('/tts')) {
          next();
          return;
        }

        if (method === 'OPTIONS') {
          res.statusCode = 204;
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
          res.end();
          return;
        }

        try {
          const db = ensureDbFile(dbPath);

          // GET /api/state
          if (pathname === '/state' && method === 'GET') {
            sendJson(res, 200, db);
            return;
          }

          // PUT /api/account
          if (pathname === '/account' && method === 'PUT') {
            const body = await readJsonBody(req);
            db.account = { ...db.account, ...body } as LocalDbSchema['account'];
            writeDbFile(dbPath, db);
            sendJson(res, 200, { account: db.account, updatedAt: db.updatedAt });
            return;
          }

          // PUT /api/ledger
          if (pathname === '/ledger' && method === 'PUT') {
            const body = await readJsonBody(req);
            db.ledger = body;
            writeDbFile(dbPath, db);
            sendJson(res, 200, { ok: true, updatedAt: db.updatedAt });
            return;
          }

          // GET /api/bills
          if (pathname === '/bills' && method === 'GET') {
            sendJson(res, 200, { bills: db.bills, updatedAt: db.updatedAt });
            return;
          }

          // POST /api/bills
          if (pathname === '/bills' && method === 'POST') {
            const body = await readJsonBody(req);
            const id = typeof body.id === 'string' && body.id ? body.id : `bill-${Date.now()}`;
            const created = {
              ...body,
              id,
              createdAt: typeof body.createdAt === 'string' ? body.createdAt : new Date().toISOString(),
            };
            db.bills = [created, ...db.bills.filter((b) => b.id !== id)];
            writeDbFile(dbPath, db);
            sendJson(res, 201, { bill: created, updatedAt: db.updatedAt });
            return;
          }

          // PATCH /api/bills/:id
          const billMatch = pathname.match(/^\/bills\/([^/]+)$/);
          if (billMatch && method === 'PATCH') {
            const billId = decodeURIComponent(billMatch[1]);
            const body = await readJsonBody(req);
            let updatedBill: Record<string, unknown> | null = null;
            db.bills = db.bills.map((b) => {
              if (b.id === billId) {
                updatedBill = { ...b, ...body };
                return updatedBill as Record<string, unknown> & { id: string };
              }
              return b;
            });
            if (!updatedBill) {
              sendJson(res, 404, { error: 'Bill not found' });
              return;
            }
            writeDbFile(dbPath, db);
            sendJson(res, 200, { bill: updatedBill, updatedAt: db.updatedAt });
            return;
          }

          // GET /api/harvest-reminders
          if (pathname === '/harvest-reminders' && method === 'GET') {
            sendJson(res, 200, { harvestReminders: db.harvestReminders, updatedAt: db.updatedAt });
            return;
          }

          // POST /api/harvest-reminders
          if (pathname === '/harvest-reminders' && method === 'POST') {
            const body = await readJsonBody(req);
            const id = typeof body.id === 'string' && body.id ? body.id : `harv-${Date.now()}`;
            const created = {
              ...body,
              id,
              createdAt: typeof body.createdAt === 'string' ? body.createdAt : new Date().toISOString(),
            };
            db.harvestReminders = [created, ...db.harvestReminders.filter((r) => r.id !== id)];
            writeDbFile(dbPath, db);
            sendJson(res, 201, { reminder: created, updatedAt: db.updatedAt });
            return;
          }

          // PATCH / DELETE /api/harvest-reminders/:id
          const remMatch = pathname.match(/^\/harvest-reminders\/([^/]+)$/);
          if (remMatch && method === 'PATCH') {
            const remId = decodeURIComponent(remMatch[1]);
            const body = await readJsonBody(req);
            let updatedRem: Record<string, unknown> | null = null;
            db.harvestReminders = db.harvestReminders.map((r) => {
              if (r.id === remId) {
                updatedRem = { ...r, ...body };
                return updatedRem as Record<string, unknown> & { id: string };
              }
              return r;
            });
            if (!updatedRem) {
              sendJson(res, 404, { error: 'Reminder not found' });
              return;
            }
            writeDbFile(dbPath, db);
            sendJson(res, 200, { reminder: updatedRem, updatedAt: db.updatedAt });
            return;
          }

          if (remMatch && method === 'DELETE') {
            const remId = decodeURIComponent(remMatch[1]);
            db.harvestReminders = db.harvestReminders.filter((r) => r.id !== remId);
            writeDbFile(dbPath, db);
            sendJson(res, 200, { deletedId: remId, updatedAt: db.updatedAt });
            return;
          }

          next();
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Local backend error';
          sendJson(res, 500, { error: message });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), bsVaaniServerPlugin()],
  server: {
    host: true,
    port: 5173,
    watch: {
      ignored: ['**/data/**', '**/db.json', '**/data/db.json'],
    },
  },
});
