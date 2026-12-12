import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Home, LogIn, Menu } from 'lucide-react';
import { useLocale, useT } from '@lab/i18n';
import { cn } from '@lab/utils';
import { messages } from '../i18n';

/** The floating header bar of the site, simplified (logo, main links, sign in). */
export function SiteHeader({ onLogo, active = 1 }: { onLogo?: () => void; active?: number }) {
  const t = useT(messages);
  return (
    <div className="container mx-auto px-4 pt-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-card/90 px-3 py-2 shadow-sm backdrop-blur-md">
        <button
          type="button"
          onClick={onLogo}
          className="cursor-pointer rounded-lg bg-white px-2.5 py-1 text-2xl leading-none font-bold tracking-tight focus-visible:ring-4 focus-visible:ring-secondary/30 focus-visible:outline-none"
          dir="ltr"
        >
          <span className="text-[#0f766e]">go</span>
          <span className="text-[#1e2a5a]">teav</span>
        </button>
        <nav className="hidden items-center gap-1 rounded-xl border border-border bg-surface-2/80 p-1 lg:flex">
          {t.site.nav.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={onLogo}
              className={cn(
                'cursor-pointer rounded-lg px-4 py-1.5 text-sm font-bold transition-colors',
                index === active ? 'bg-card text-brand-ink shadow-xs' : 'text-ink hover:text-foreground',
              )}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold text-ink sm:flex">
            <LogIn className="size-4 rtl:-scale-x-100" aria-hidden />
            {t.site.signIn}
          </span>
          <span
            aria-label={t.site.menu}
            role="img"
            className="flex size-10 items-center justify-center rounded-lg border border-border text-ink lg:hidden"
          >
            <Menu className="size-5" aria-hidden />
          </span>
        </div>
      </div>
    </div>
  );
}

/** HeroBanner of the inner pages, simplified: a navy band with breadcrumb and title (no photo, no gradient). */
export function HeroBand({
  title,
  subtitle,
  crumbs,
  onCrumb,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  crumbs?: [string, string];
  onCrumb?: () => void;
  children?: ReactNode;
  className?: string;
}) {
  const locale = useLocale();
  const Chevron = locale === 'ar' ? ChevronLeft : ChevronRight;
  return (
    <div className={cn('bg-surface-brand pb-28 dark:bg-surface-brand-deep', className)}>
      <SiteHeader onLogo={onCrumb} />
      <div className="container mx-auto px-4 pt-8 sm:pt-10">
        {crumbs && (
          <nav aria-label="breadcrumb" className="mb-3 flex items-center gap-1.5 text-sm font-medium text-on-brand-muted">
            <Home className="size-4" aria-hidden />
            <Chevron className="size-3.5" aria-hidden />
            <button
              type="button"
              onClick={onCrumb}
              className="cursor-pointer rounded underline-offset-4 hover:text-on-brand hover:underline focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
            >
              {crumbs[0]}
            </button>
            <Chevron className="size-3.5" aria-hidden />
            <span className="text-on-brand">{crumbs[1]}</span>
          </nav>
        )}
        <h1 className="text-3xl font-bold tracking-tight text-on-brand sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl text-sm text-on-brand-muted sm:text-base">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
