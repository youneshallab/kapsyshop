import type { Metadata, Viewport } from 'next';
import { Sora } from 'next/font/google';
import '@/app/globals.css';
import { getAuthenticatedAdmin } from '@/lib/supabase/server';
import AdminShell from '@/components/admin/AdminShell';

const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sora',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Kapsy Admin — Back-Office',
  description: 'Tableau de bord administrateur Kapsy Shop',
  manifest: '/admin-manifest.webmanifest',
  robots: {
    index: false,
    follow: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Kapsy Admin',
  },
  icons: {
    icon: '/admin-icon-192.png',
    apple: '/admin-icon-192.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#1E3A8A',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('kapsy-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`;

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getAuthenticatedAdmin();

  return (
    <html lang="fr" suppressHydrationWarning className={sora.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className={`min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 ${sora.className}`}
      >
        {auth ? (
          <AdminShell adminEmail={auth.user.email ?? ''}>{children}</AdminShell>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
