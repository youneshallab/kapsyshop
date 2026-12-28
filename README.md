# Kapsy Shop

Trilingual (French / English / Arabic with RTL) e-commerce storefront for **Kapsy**, a Moroccan handcrafted leather accessories brand (bracelets and wallets).

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Components, ISR)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS 3.4 + `next/font/google` (`Sora` for Latin, `El Messiri` for Arabic, `Teko` for brand logo)
- **State Management:** Zustand (persistent shopping cart with `localStorage`)
- **Backend & Database:** Supabase (PostgreSQL, Row Level Security, Storage & Back-Office Auth)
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
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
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
