import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  getStorageStatus,
  saveCelebrationEnquiry,
  saveContactEnquiry,
} from './server/storage.ts';
import {
  sendCelebrationNotification,
  sendContactNotification,
} from './server/mailer.ts';
import {
  validateCelebrationInput,
  validateContactInput,
} from './server/validation.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Sliding-window rate limiter per IP for public enquiry routes
const rateBuckets = new Map<string, number[]>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 10;

function enquiryRateLimiter(req: Request, res: Response, next: NextFunction) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const recent = (rateBuckets.get(key) || []).filter(
    (ts) => now - ts < WINDOW_MS
  );

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    res.status(429).json({
      ok: false,
      message:
        'Too many enquiries sent recently. Please wait a few minutes before submitting again.',
    });
    return;
  }

  recent.push(now);
  rateBuckets.set(key, recent);
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      const storage = await getStorageStatus();
      res.json({ ok: true, storage });
    } catch {
      res.status(500).json({ ok: false });
    }
  });

  app.post('/api/contact', enquiryRateLimiter, async (req: Request, res: Response) => {
    try {
      const validation = validateContactInput(req.body);
      if (!validation.ok || !validation.data) {
        res.status(400).json({
          ok: false,
          message: 'Please check the highlighted fields and try again.',
          errors: validation.errors,
        });
        return;
      }

      const saved = await saveContactEnquiry(validation.data, req.ip || 'unknown');
      const mailStatus = await sendContactNotification(
        validation.data,
        saved.referenceId
      );

      res.status(201).json({
        ok: true,
        referenceId: saved.referenceId,
        emailSent: mailStatus.sent,
        message:
          'Thank you for reaching out to Cafe #9. Your message has been received and saved.',
      });
    } catch (err) {
      console.error('[Cafe #9 API] Contact error:', err);
      res.status(500).json({
        ok: false,
        message:
          'Unable to submit your message right now. Please try again shortly.',
      });
    }
  });

  app.post(
    '/api/celebrations',
    enquiryRateLimiter,
    async (req: Request, res: Response) => {
      try {
        const validation = validateCelebrationInput(req.body);
        if (!validation.ok || !validation.data) {
          res.status(400).json({
            ok: false,
            message: 'Please check the celebration details and try again.',
            errors: validation.errors,
          });
          return;
        }

        const saved = await saveCelebrationEnquiry(
          validation.data,
          req.ip || 'unknown'
        );
        const mailStatus = await sendCelebrationNotification(
          validation.data,
          saved.referenceId
        );

        res.status(201).json({
          ok: true,
          referenceId: saved.referenceId,
          emailSent: mailStatus.sent,
          message:
            'Your celebration enquiry has been received. Our team at Cafe #9 will review your request and connect with you directly.',
        });
      } catch (err) {
        console.error('[Cafe #9 API] Celebration error:', err);
        res.status(500).json({
          ok: false,
          message:
            'Unable to submit your celebration enquiry right now. Please try again shortly.',
        });
      }
    }
  );

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cafe #9 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Cafe #9 server:', err);
  process.exit(1);
});
