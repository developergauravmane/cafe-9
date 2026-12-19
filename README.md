# Cafe #9 Umarkhed — Cinematic 3D Web Experience

Official website and interactive digital menu for **Cafe #9**, Umarkhed, Maharashtra, India.

- **Tagline**: *Cafe #9 Is Always Fine.*
- **Owner**: Amol Deosarkar
- **Instagram**: [@cafe9_umarkhed](https://www.instagram.com/cafe9_umarkhed/)
- **Google Maps**: [Directions to Cafe #9](https://maps.app.goo.gl/SH1fEVRa9TGMcapx5)

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Three.js (procedural 3D coffee cup, metallic 3D `#9`, coffee beans, GLSL steam shaders), GSAP + ScrollTrigger, Framer Motion, Web Audio API
- **Backend**: Node.js, Express (`server.ts`), MongoDB (primary via `MONGODB_URI`) with automatic embedded SQLite (`node:sqlite`) persistence fallback when `MONGODB_URI` is unset, Nodemailer owner email notifications, server-side validation, honeypot spam protection, and IP rate limiting.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (copy `.env.example` to `.env` or set secrets in your hosting environment):
   - `MONGODB_URI`: Optional MongoDB connection string. If omitted, enquiries are automatically saved to `data/cafe9_enquiries.sqlite`.
   - `MONGODB_DB_NAME`: MongoDB database name (defaults to `cafe9_umarkhed`).
   - `OWNER_EMAIL`: Email address where new contact and celebration enquiries should be sent.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`: SMTP credentials for Nodemailer owner email notifications.
3. Run development server (Express + Vite middleware on port 3000):
   ```bash
   npm run dev
   ```

## Production Build & Deployment

```bash
npm run build
NODE_ENV=production npm start
```

- `npm run build` outputs the compiled frontend into `dist/`.
- `npm start` executes `node server.ts` (Node 22+ native TypeScript support) to serve both the `/api/*` enquiry endpoints and the production frontend.

## Updating the Digital Menu

Edit `/src/data/cafeData.ts` (`CAFE9_MENU_DATA`) to add, update, or remove verified categories and dishes.
