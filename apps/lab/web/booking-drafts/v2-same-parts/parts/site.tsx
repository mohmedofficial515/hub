/**
 * The site frame around every piece, simplified: the floating header bar and the shared `HeroBanner`
 * (components/shared/hero-banner.tsx: photo, flat scrim, bottom fade, breadcrumb, title, teal accent line).
 * The photos are stand-ins; the real ones live in web/public, which the lab does not serve.
 */
import type { ReactNode } from 'react';
import { ChevronRight, Home, Menu, UserPlus, LogIn } from 'lucide-react';
import { useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';

export const PHOTOS = {
  reservation: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1600&q=70&auto=format&fit=crop',
  results: 'https://images.unsplash.com/photo-1500835556837-99ac94a94552?w=1600&q=70&auto=format&fit=crop',
  home: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1800&q=70&auto=format&fit=crop',
  account: 'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1600&q=70&auto=format&fit=crop',
} as const;

/** A photo layer with a solid stand-in colour while it loads (or when the lab is offline). */
export function Photo({ src, className }: { src: string; className?: string }) {
  return (
    <div className={cn('absolute inset-0 bg-slate-600 bg-cover bg-center', className)} style={{ backgroundImage: `url('${src}')` }} />
  );
}

/** The floating header: logo, the nav group (large screens), sign in and sign up. Links call `onLeave` in the checkout. */
export function SiteHeader({ onLeave }: { onLeave?: () => void }) {
  const t = useT(messages).site;
  const link = (label: string, active = false) => (
    <button
      key={label}
      type="button"
      onClick={onLeave}
      className={cn(
        'cursor-pointer rounded-xl px-4 py-2 text-sm font-bold whitespace-nowrap transition-colors',
        active ? 'bg-card text-brand-ink shadow-sm' : 'text-ink hover:text-brand-ink',
      )}
    >
      {label}
    </button>
  );
  return (
    <header className="absolute inset-x-0 top-0 z-30 px-3 lg:px-6">
      <div className="bg-card/80 border-border/60 mx-auto flex h-16 max-w-[1400px] items-center gap-3 rounded-b-[28px] border border-t-0 px-3 shadow-sm backdrop-blur-xl lg:h-[72px] lg:px-5">
        <button
          type="button"
          onClick={onLeave}
          dir="ltr"
          translate="no"
          className="bg-background text-brand-ink cursor-pointer rounded-lg px-3 py-1.5 text-2xl leading-none font-bold tracking-tight shadow-xs"
        >
          go<span className="text-secondary">t</span>eav
        </button>
        <nav className="bg-surface-3/70 ms-2 hidden items-center gap-1 rounded-2xl p-1 xl:flex">
          {link(t.nav.hotels)}
          {link(t.nav.flights, true)}
          {link(t.nav.packages)}
          {link(t.nav.about)}
          {link(t.nav.contact)}
          {link(t.nav.manage)}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <span className="bg-surface-3/70 hidden items-center gap-1 rounded-2xl p-1 sm:flex">
            <button type="button" onClick={onLeave} className="text-ink flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold">
              <LogIn className="size-4 rtl:rotate-180" aria-hidden />
              {t.signIn}
            </button>
            <button type="button" onClick={onLeave} className="bg-secondary flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-white">
              <UserPlus className="size-4" aria-hidden />
              {t.signUp}
            </button>
          </span>
          <button
            type="button"
            onClick={onLeave}
            aria-label={t.menu}
            className="border-border bg-card text-ink flex size-11 cursor-pointer items-center justify-center rounded-xl border xl:hidden"
          >
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </header>
  );
}

/** components/shared/hero-banner.tsx without the scroll parallax. */
export function HeroBanner({
  title,
  subtitle,
  crumbs,
  photo,
  heightClass = 'h-[320px] sm:h-[300px] lg:h-[320px]',
  onCrumb,
}: {
  title: string;
  subtitle?: string;
  crumbs: string[];
  photo: string;
  heightClass?: string;
  onCrumb?: () => void;
}) {
  return (
    <section className={cn('relative mb-12 w-full overflow-hidden', heightClass)}>
      <div className="hero-fade absolute inset-0 overflow-hidden">
        <Photo src={photo} className="scale-105" />
        <div aria-hidden className="photo-scrim-full absolute inset-0" />
      </div>
      <div className="relative z-10 mx-auto mt-2 flex h-full w-full max-w-7xl flex-col justify-center px-4 pt-10 md:px-16 lg:px-24">
        <nav className="mb-4 flex flex-wrap items-center gap-1 text-xs text-white/70 md:text-sm">
          <button type="button" onClick={onCrumb} className="flex cursor-pointer items-center gap-1 text-white/80 hover:text-white">
            <Home className="size-4" aria-hidden />
          </button>
          {crumbs.map((crumb, index) => (
            <span key={crumb} className="flex items-center gap-1">
              <ChevronRight className="size-4 shrink-0 text-white/80 rtl:rotate-180" aria-hidden />
              {index < crumbs.length - 1 ? (
                <button type="button" onClick={onCrumb} className="cursor-pointer font-medium text-white/80 hover:text-white">
                  {crumb}
                </button>
              ) : (
                <span className="font-medium text-white/80">{crumb}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="text-4xl leading-tight font-bold tracking-tight text-white drop-shadow-lg sm:text-5xl md:text-6xl">{title}</h1>
        {subtitle && <p className="mt-3 text-base font-medium text-white/85 drop-shadow sm:text-lg">{subtitle}</p>}
        <div className="bg-secondary mt-4 h-1 w-16 rounded-full" />
      </div>
    </section>
  );
}

/** Page wrapper with the header on the photo. */
export function SitePage({ children, onLeave }: { children: ReactNode; onLeave?: () => void }) {
  return (
    <div className="bg-background text-foreground relative min-h-screen overflow-clip pb-48 lg:pb-20">
      <SiteHeader onLeave={onLeave} />
      {children}
    </div>
  );
}
