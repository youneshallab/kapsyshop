# Kapsy Shop

Trilingual (French / English / Arabic with RTL) e-commerce storefront for **Kapsy**, a Moroccan handcrafted leather accessories brand (bracelets and wallets).

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Components, ISR)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS 3.4 + `next/font/google` (`Sora` for Latin, `El Messiri` for Arabic, `Teko` for brand logo)
- **State Management:** Zustand (persistent shopping cart with `localStorage`)
- **CMS:** Contentful (server-side data fetching)
- **Database:** Firebase Firestore (orders & newsletter subscriptions)
- **Icons:** Lucide React
- **i18n:** Route-based bilingual support (`/fr/...` and `/en/...`) with automatic locale detection middleware

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```env
   CONTENTFUL_SPACE_ID=...
   CONTENTFUL_ENVIRONMENT=master
   CONTENTFUL_ACCESS_TOKEN=...

   NEXT_PUBLIC_FIREBASE_API_KEY=...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   NEXT_PUBLIC_FIREBASE_APP_ID=...
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) — you will automatically be redirected to `/fr` or `/en` based on your browser language or saved preference.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Create production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint checks
- `npm run typecheck` — Run TypeScript compiler check (`tsc --noEmit`)
