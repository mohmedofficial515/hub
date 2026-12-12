/**
 * The page frame around every piece, simplified: the floating site header and the photo hero (HeroBanner /
 * AccountHero). The lab has no access to the site's photos, so the hero is the site's deep brand surface.
 */
import type { ReactNode } from 'react';
import { Bell, LogIn, Menu, UserPlus } from 'lucide-react';
import { cn } from '@lab/utils';
import { useText } from './data';

export function SiteHeader({ signedIn = true, active = 1, phone = false }: { signedIn?: boolean; active?: number; phone?: boolean }) {
  const { t } = useText();
  return (
    <div className="container mx-auto px-4 pt-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 px-3 py-2.5 backdrop-blur-md">
        <span className="rounded-lg bg-white px-2.5 py-1 text-xl leading-none font-extrabold tracking-tight text-surface-brand-deep" dir="ltr">
          go<span className="text-action">teav</span>
        </span>
        <nav aria-label="site" className={cn('hidden items-center gap-1 rounded-xl border border-white/15 bg-white/5 p-1', !phone && 'lg:flex')}>
          {t.site.nav.map((item, index) => (
            <span
              key={item}
              className={cn('rounded-lg px-3.5 py-1.5 text-sm font-bold', index === active ? 'text-surface-brand-deep bg-white' : 'text-white/90')}
            >
              {item}
            </span>
          ))}
        </nav>
        {signedIn ? (
          <span className="flex items-center gap-2">
            <span className="hidden size-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white sm:flex">
              <Bell className="size-4" aria-hidden />
            </span>
            <span className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 py-1 ps-1 pe-3 text-white">
              <span className="bg-brand flex size-8 items-center justify-center rounded-full text-sm font-bold">{t.site.account.slice(0, 1)}</span>
              <span className="leading-tight">
                <span className="block text-sm font-bold">{t.site.account}</span>
                <span className="text-highlight block text-[11px] font-semibold">{t.site.level}</span>
              </span>
            </span>
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <span className={cn('hidden items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold text-white', !phone && 'sm:flex')}>
              <LogIn className="size-4 rtl:-scale-x-100" aria-hidden />
              {t.site.signIn}
            </span>
            <span className={cn('bg-action hidden items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-bold text-white', !phone && 'sm:flex')}>
              <UserPlus className="size-4" aria-hidden />
              {t.site.signUp}
            </span>
            <span className={cn('flex size-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white', !phone && 'sm:hidden')}>
              <Menu className="size-5" aria-hidden />
            </span>
          </span>
        )}
      </div>
    </div>
  );
}

/** HeroBanner: big title and subtitle; the content below rises over its bottom edge. */
export function HeroBand({
  title,
  sub,
  badge,
  center = false,
  phone = false,
  signedIn,
  active,
  className,
  children,
}: {
  title?: string;
  sub?: string;
  badge?: ReactNode;
  center?: boolean;
  phone?: boolean;
  signedIn?: boolean;
  active?: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn('bg-surface-brand-deep relative h-[250px] text-white sm:h-[280px]', className)}>
      <SiteHeader signedIn={signedIn} active={active} phone={phone} />
      <div className={cn('container mx-auto px-4 pt-6 sm:pt-8', center && 'text-center')}>
        {badge}
        {title && <h1 className={cn('mt-2 text-3xl font-extrabold tracking-tight text-balance', !phone && 'sm:text-4xl')}>{title}</h1>}
        {sub && <p className={cn('mt-2 text-sm font-medium text-white/80', !phone && 'sm:text-base')}>{sub}</p>}
        {children}
      </div>
    </div>
  );
}
