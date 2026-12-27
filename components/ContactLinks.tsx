import { Mail, MessageCircle, Instagram, Facebook } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/constants';

interface ContactLinksProps {
  includeSocial?: boolean;
}

export default function ContactLinks({ includeSocial = false }: ContactLinksProps) {
  return (
    <div className="mt-4 flex flex-col gap-3">
      <a
        href={`mailto:${SITE_CONFIG.email}`}
        className="inline-flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-brand-900 transition-colors hover:border-brand-900 hover:bg-brand-50 sm:w-fit sm:text-base"
      >
        <Mail className="h-5 w-5 shrink-0 text-brand-700" />
        <span className="break-all">{SITE_CONFIG.email}</span>
      </a>

      <a
        href={`https://wa.me/${SITE_CONFIG.whatsappNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-brand-900 transition-colors hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 sm:w-fit sm:text-base"
      >
        <MessageCircle className="h-5 w-5 shrink-0 text-emerald-600" />
        <span>
          WhatsApp : <span dir="ltr" className="inline-block">{SITE_CONFIG.whatsappDisplay}</span>
        </span>
      </a>

      {includeSocial && (
        <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={SITE_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-brand-900 transition-colors hover:border-pink-500 hover:bg-pink-50 hover:text-pink-700 sm:w-fit sm:text-base"
          >
            <Instagram className="h-5 w-5 shrink-0 text-pink-600" />
            <span>Instagram ({SITE_CONFIG.instagramHandle})</span>
          </a>

          <a
            href={SITE_CONFIG.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-brand-900 transition-colors hover:border-sky-600 hover:bg-sky-50 hover:text-sky-700 sm:w-fit sm:text-base"
          >
            <Facebook className="h-5 w-5 shrink-0 text-sky-600" />
            <span>Facebook</span>
          </a>
        </div>
      )}
    </div>
  );
}
