'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Loader2, Lock, Mail, Sparkles } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import KapsyLogo from '@/components/KapsyLogo';
import { cn } from '@/lib/utils';

const ALLOWED_ADMINS = ['youneshallab@gmail.com', 'kapsyshop@gmail.com'];

type AuthMode = 'signin' | 'signup' | 'magic';

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!ALLOWED_ADMINS.includes(normalizedEmail)) {
      setError("Accès refusé : cette adresse e-mail n'est pas autorisée en tant qu'administrateur.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === 'magic') {
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: normalizedEmail,
          options: {
            emailRedirectTo: `${window.location.origin}/admin`,
          },
        });
        if (otpError) throw otpError;
        setInfo('Lien de connexion envoyé ! Vérifie ta boîte e-mail et clique sur le lien.');
        return;
      }

      if (mode === 'signup') {
        if (password.length < 8) {
          setError('Le mot de passe doit contenir au moins 8 caractères.');
          return;
        }
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/admin`,
          },
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          router.push('/admin');
          router.refresh();
        } else {
          setInfo(
            'Compte admin créé ! Confirme ton e-mail via le lien reçu dans ta boîte de réception, puis connecte-toi.'
          );
          setMode('signin');
        }
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (signInError) throw signInError;
      router.push('/admin');
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erreur de connexion.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-brand-50 via-white to-slate-50 px-4 py-12 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <KapsyLogo variant="light" size="md" />
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-900 dark:bg-brand-950 dark:text-sky-300">
            <Lock className="h-3.5 w-3.5" />
            <span>Back-Office Admin</span>
          </span>
        </div>

        {/* Auth Mode Switcher */}
        <div className="mt-6 grid grid-cols-3 rounded-xl bg-slate-100 p-1 text-xs font-semibold dark:bg-slate-950">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
              setInfo(null);
            }}
            className={cn(
              'rounded-lg py-2 transition-all',
              mode === 'signin' ? 'bg-white text-brand-900 shadow-sm' : 'text-slate-500'
            )}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
              setInfo(null);
            }}
            className={cn(
              'rounded-lg py-2 transition-all',
              mode === 'signup' ? 'bg-white text-brand-900 shadow-sm' : 'text-slate-500'
            )}
          >
            1ère fois
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('magic');
              setError(null);
              setInfo(null);
            }}
            className={cn(
              'rounded-lg py-2 transition-all',
              mode === 'magic' ? 'bg-white text-brand-900 shadow-sm' : 'text-slate-500'
            )}
          >
            Lien e-mail
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-sm font-semibold text-brand-900">
              E-mail administrateur
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="youneshallab@gmail.com"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15"
              />
            </div>
          </div>

          {mode !== 'magic' && (
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-brand-900"
              >
                {mode === 'signup' ? 'Choisir un mot de passe (min. 8 car.)' : 'Mot de passe'}
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={mode === 'signup' ? 8 : 1}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-900 focus:outline-none focus:ring-2 focus:ring-brand-900/15"
                />
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {info && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-900 px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-brand-800 disabled:opacity-60 focus-ring"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === 'magic' ? (
              <Sparkles className="h-4 w-4" />
            ) : null}
            <span>
              {mode === 'signin'
                ? 'Se connecter'
                : mode === 'signup'
                  ? 'Activer mon compte admin'
                  : 'Envoyer un lien magique'}
            </span>
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-400">
          Accès strictement réservé à l&apos;équipe Kapsy.
        </p>
      </div>
    </div>
  );
}
