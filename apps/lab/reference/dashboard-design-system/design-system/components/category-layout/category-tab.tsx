/**
 * @file Design-system category tab: a single nav link with active and focus-visible styles
 *
 */

import Link from "next/link";
import { cn } from "@/lib/utils";

export function CategoryTab({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-12 font-semibold outline-none transition-colors duration-200",
        "focus-visible:ring-[3px] focus-visible:ring-ring/50",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
