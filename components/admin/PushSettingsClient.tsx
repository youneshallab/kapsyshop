'use client';

import { useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Download,
  Loader2,
  Send,
  ShieldCheck,
  Smartphone,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import {
  KACHING_SOUND_URL,
  isOrderSoundEnabled,
  playCashRegisterSound,
  setOrderSoundEnabled,
} from '@/lib/sound';

export interface PushDeviceRow {
  id: string;
  endpoint: string;
  device_label: string;
  created_at: string;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function detectDeviceLabel(): string {
  const ua = navigator.userAgent;
  if (/iPhone/i.test(ua)) return 'iPhone (PWA)';
  if (/iPad/i.test(ua)) return 'iPad (PWA)';
  if (/Samsung|SM-/i.test(ua)) return 'Samsung (Android)';
  if (/Android/i.test(ua)) return 'Android';
  if (/Mac/i.test(ua)) return 'Mac';
  if (/Windows/i.test(ua)) return 'Windows';
  return 'Navigateur';
}

export default function PushSettingsClient({
  initialDevices,
  adminEmails,
  vapidPublicKey,
  hasServiceRoleKey,
}: {
  initialDevices: PushDeviceRow[];
  adminEmails: string[];
  vapidPublicKey: string;
  hasServiceRoleKey: boolean;
}) {
  const [devices, setDevices] = useState<PushDeviceRow[]>(initialDevices);
  const [supported, setSupported] = useState(false);
  const [subscribedEndpoint, setSubscribedEndpoint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setSoundEnabled(isOrderSoundEnabled());

    const isSupported =
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window;
    setSupported(isSupported);

    if (!isSupported) return;

    navigator.serviceWorker
      .getRegistration('/admin')
      .then((reg) => reg?.pushManager.getSubscription())
      .then((sub) => {
        if (sub) setSubscribedEndpoint(sub.endpoint);
      })
      .catch(() => {});
  }, []);

  const refreshDevices = async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from('push_subscriptions')
      .select('id, endpoint, device_label, created_at')
      .order('created_at', { ascending: false });
    if (data) setDevices(data as PushDeviceRow[]);
  };

  const handleEnablePush = async () => {
    if (!vapidPublicKey) {
      setFeedback({ type: 'err', text: 'Clé NEXT_PUBLIC_VAPID_PUBLIC_KEY manquante.' });
      return;
    }

    setBusy(true);
    setFeedback(null);

    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setFeedback({
          type: 'err',
          text: 'Permission refusée. Autorise les notifications dans les réglages du téléphone.',
        });
        return;
      }

      const reg = await navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin' });
      await navigator.serviceWorker.ready;

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey) as BufferSource,
      });

      const json = sub.toJSON();
      const res = await fetch('/api/admin/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
          deviceLabel: detectDeviceLabel(),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erreur d'enregistrement.");
      }

      setSubscribedEndpoint(sub.endpoint);
      await refreshDevices();
      setFeedback({
        type: 'ok',
        text: 'Notifications activées sur cet appareil ! Clique sur « Tester » pour vérifier.',
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : "Impossible d'activer les notifications.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDisablePush = async () => {
    if (!subscribedEndpoint) return;
    setBusy(true);
    setFeedback(null);

    try {
      const reg = await navigator.serviceWorker.getRegistration('/admin');
      const sub = await reg?.pushManager.getSubscription();
      if (sub) await sub.unsubscribe();

      await fetch('/api/admin/push/subscribe', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: subscribedEndpoint }),
      });

      setSubscribedEndpoint(null);
      await refreshDevices();
      setFeedback({ type: 'ok', text: 'Notifications désactivées sur cet appareil.' });
    } catch {
      setFeedback({ type: 'err', text: 'Erreur lors de la désactivation.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSendTest = async () => {
    setTesting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/push/test', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Échec du test.');
      setFeedback({
        type: 'ok',
        text: `Notification test envoyée (${data.sent} appareil${data.sent > 1 ? 's' : ''} atteint${data.sent > 1 ? 's' : ''}).`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Échec de la notification test.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setOrderSoundEnabled(next);
    if (next) {
      void playCashRegisterSound({ force: true });
    }
  };

  const handlePreviewSound = () => {
    void playCashRegisterSound({ force: true });
  };

  const handleRemoveDevice = async (device: PushDeviceRow) => {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.from('push_subscriptions').delete().eq('id', device.id);
    if (!error) {
      setDevices((prev) => prev.filter((d) => d.id !== device.id));
      if (device.endpoint === subscribedEndpoint) setSubscribedEndpoint(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-900 dark:text-white sm:text-3xl">
          Notifications & App Mobile
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Configure les notifications de commandes sur ton iPhone et ton Samsung.
        </p>
      </div>

      {/* Push Activation Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-900 dark:bg-brand-950 dark:text-sky-300">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-brand-900 dark:text-white">
                Notifications Push sur cet appareil
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Reçois une alerte instantanée sur l&apos;écran verrouillé dès qu&apos;un client passe
                commande.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {subscribedEndpoint ? (
              <>
                <button
                  type="button"
                  onClick={handleSendTest}
                  disabled={testing}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-900 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-60"
                >
                  {testing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>Tester</span>
                </button>
                <button
                  type="button"
                  onClick={handleDisablePush}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <BellOff className="h-3.5 w-3.5" />
                  <span>Désactiver</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleEnablePush}
                disabled={busy || !supported}
                className="inline-flex items-center gap-2 rounded-full bg-brand-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-800 disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bell className="h-4 w-4" />}
                <span>Activer sur cet appareil</span>
              </button>
            )}
          </div>
        </div>

        {!supported && (
          <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            Sur <strong>iPhone</strong>, ajoute d&apos;abord Kapsy Admin sur l&apos;écran
            d&apos;accueil via Safari (Partager → Sur l&apos;écran d&apos;accueil), puis ouvre
            l&apos;icône installée pour activer les notifications Push.
          </p>
        )}

        {!hasServiceRoleKey && (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <strong>Configuration serveur :</strong> ajoute <code>SUPABASE_SERVICE_ROLE_KEY</code>{' '}
            (depuis Supabase Dashboard → Project Settings → API → <code>service_role</code>) dans{' '}
            <code>.env.local</code> et Vercel pour déclencher les notifications automatiques lors
            des commandes clients.
          </p>
        )}

        {feedback && (
          <div
            className={
              feedback.type === 'ok'
                ? 'mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800'
                : 'mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700'
            }
          >
            {feedback.type === 'ok' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Subscribed Devices List */}
        {devices.length > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Appareils connectés ({devices.length})
            </p>
            <ul className="mt-2 divide-y divide-slate-100">
              {devices.map((d) => (
                <li key={d.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div className="flex items-center gap-2.5">
                    <Smartphone className="h-4 w-4 text-brand-700" />
                    <div>
                      <p className="font-semibold text-brand-900">{d.device_label}</p>
                      <p className="text-xs text-slate-400">
                        Ajouté le {new Date(d.created_at).toLocaleDateString('fr-MA')}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveDevice(d)}
                    aria-label="Retirer l'appareil"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Shopify-style "Ka-Ching" Sound Settings */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </span>
            <div>
              <h2 className="text-lg font-bold text-brand-900 dark:text-white">
                Son « Ka-Ching » (style Shopify)
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Joue un son de caisse enregistreuse à chaque nouvelle commande dans Kapsy Admin.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePreviewSound}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Écouter « Ka-Ching »</span>
            </button>
            <button
              type="button"
              onClick={handleToggleSound}
              className={
                soundEnabled
                  ? 'inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50'
                  : 'inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100'
              }
            >
              {soundEnabled ? (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>Couper le son</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Réactiver</span>
                </>
              )}
            </button>
            <a
              href={KACHING_SOUND_URL}
              download="kapsy-kaching.wav"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Télécharger (.wav)</span>
            </a>
          </div>
        </div>

        <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 px-3.5 py-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-950 dark:text-slate-400">
          <p>
            <strong>Dans l&apos;app / onglet ouvert :</strong> le son « Ka-Ching » se déclenche
            automatiquement dès qu&apos;une commande arrive.
          </p>
          <p>
            <strong>Écran verrouillé (Samsung / Android) :</strong> télécharge{' '}
            <code>kapsy-kaching.wav</code> ci-dessus puis choisis-le dans{' '}
            <em>Paramètres → Applications → Chrome (ou Kapsy Admin) → Notifications → Son</em>.
          </p>
          <p>
            <strong>Écran verrouillé (iPhone / iOS) :</strong> Apple impose la sonnerie système pour
            les Web Apps (PWA) quand le téléphone est verrouillé ; le « Ka-Ching » joue dès que
            Kapsy Admin est ouvert.
          </p>
        </div>
      </section>

      {/* Install PWA Guide: iPhone & Samsung */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-brand-900 dark:text-white">
            Installer sur iPhone (iOS)
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            <li>
              Ouvre <strong>kapsy.ma/admin</strong> dans <strong>Safari</strong>.
            </li>
            <li>
              Appuie sur le bouton <strong>Partager</strong> (carré avec flèche vers le haut).
            </li>
            <li>
              Choisis <strong>Sur l&apos;écran d&apos;accueil</strong> puis <strong>Ajouter</strong>.
            </li>
            <li>
              Ouvre l&apos;application <strong>Kapsy Admin</strong> depuis l&apos;écran
              d&apos;accueil et clique sur <strong>Activer sur cet appareil</strong> ci-dessus.
            </li>
          </ol>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-brand-900 dark:text-white">
            Installer sur Samsung (Android)
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            <li>
              Ouvre <strong>kapsy.ma/admin</strong> dans <strong>Chrome</strong> (ou Samsung
              Internet).
            </li>
            <li>
              Appuie sur le menu <strong>⋮</strong> en haut à droite.
            </li>
            <li>
              Sélectionne <strong>Ajouter à l&apos;écran d&apos;accueil</strong> /{' '}
              <strong>Installer l&apos;application</strong>.
            </li>
            <li>
              Ouvre <strong>Kapsy Admin</strong> puis active les notifications ci-dessus.
            </li>
          </ol>
        </section>
      </div>

      {/* Authorized Admins */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-brand-900 dark:text-white">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="text-base font-bold">Administrateurs autorisés</h2>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {adminEmails.map((email) => (
            <li
              key={email}
              className="rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-900 dark:border-brand-800 dark:bg-brand-950 dark:text-sky-200"
            >
              {email}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
