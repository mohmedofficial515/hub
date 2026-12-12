/**
 * The page frame around every piece, simplified: the floating site header and the photo hero (HeroBanner /
 * AccountHero). The lab has no access to the site's photos, so the hero is the site's deep brand surface.
 */
import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Home, LogIn, UserRound } from 'lucide-react';
import { cn } from '@lab/utils';
import { useText } from './data';

export function SiteHeader({ signedIn = true, active = 1 }: { signedIn?: boolean; active?: number }) {
  const { t } = useText();
  return (
    <div className="container mx-auto px-4 pt-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 px-3 py-2.5 backdrop-blur-md">
        <span className="rounded-lg bg-white px-2.5 py-1 text-xl leading-none font-extrabold tracking-tight text-[#1e3a5f]" dir="ltr">
          go<span className="text-action">teav</span>
        </span>
        <nav aria-label="site" className="hidden items-center gap-1 rounded-xl border border-white/15 bg-white/5 p-1 lg:flex">
          {t.site.nav.map((item, index) => (
            <span
              key={item}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-sm font-bold',
                index === active ? 'text-brand-ink bg-white' : 'text-white/90',
              )}
            >
              {item}
            </span>
          ))}
        </nav>
        {signedIn ? (
          <span className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-sm font-bold text-white">
            <UserRound className="size-4" aria-hidden />
            {t.site.account}
          </span>
        ) : (
          <span className="bg-action flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-bold text-white">
            <LogIn className="size-4 rtl:-scale-x-100" aria-hidden />
            {t.site.signIn}
          </span>
        )}
      </div>
    </div>
  );
}

/** HeroBanner: breadcrumb, big title, subtitle; the content below rises 80 px over its bottom edge. */
export function HeroBand({
  title,
  crumbs,
  signedIn,
  active,
  className,
  children,
}: {
  title: string;
  crumbs?: string[];
  signedIn?: boolean;
  active?: number;
  className?: string;
  children?: ReactNode;
}) {
  const { lang } = useText();
  const Sep = lang === 'ar' ? ChevronLeft : ChevronRight;
  return (
    <div className={cn('bg-surface-brand-deep relative h-[250px] text-white sm:h-[260px]', className)}>
      <SiteHeader signedIn={signedIn} active={active} />
      <div className="container mx-auto px-4 pt-6 sm:pt-8">
        {crumbs && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-white/80 sm:text-sm">
            <Home className="size-3.5" aria-hidden />
            {crumbs.map((crumb, index) => (
              <span key={crumb} className="flex items-center gap-1.5">
                <Sep className="size-3.5" aria-hidden />
                <span className={index === crumbs.length - 1 ? 'text-white' : undefined}>{crumb}</span>
              </span>
            ))}
          </p>
        )}
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {children}
      </div>
    </div>
  );
}
