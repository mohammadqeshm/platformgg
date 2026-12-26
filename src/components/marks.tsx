import type { ReactNode, SVGProps } from "react";
import type { CategoryId } from "@/lib/types";

/** نشان «۸»: دو دیوار که به هم می‌رسند و بینشان دری باز است. */
export function Mark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M19.2 5h9.6L46 43H33.6L24 20.4 14.4 43H2z" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 text-ink">
      <Mark className="size-8 text-accent" />
      {!compact && <span className="font-display text-[1.4rem] font-black leading-none">خان هشتم</span>}
    </span>
  );
}

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const EMBLEM: Record<CategoryId, ReactNode> = {
  action: <path d="M16.2 13.5c.4 2.6 3.6 4 3.6 7.4a3.8 3.8 0 0 1-7.6 0c0-1.5.7-2.5 1.5-3.3.2 1 .7 1.6 1.4 1.7-.3-2 .2-4.2 1.1-5.8z" fill="currentColor" />,
  horror: (<><path d="M10.6 20.8c2.8-3.9 8-3.9 10.8 0-2.8 3.9-8 3.9-10.8 0z" {...S} /><circle cx="16" cy="20.8" r="1.7" fill="currentColor" /></>),
  adventure: <path d="M10.5 24h11M12.8 24a3.2 3.2 0 0 1 6.4 0M16 16.8v1.7M11.6 18.8l1.1 1.2M20.4 18.8l-1.1 1.2" {...S} />,
  racing: <path d="M14.6 14.5 11.8 25M17.4 14.5 20.2 25M16 16.6v1.6M16 21v2.6" {...S} />,
  space: (<><circle cx="16" cy="20.5" r="2.7" fill="currentColor" /><ellipse cx="16" cy="20.5" rx="5.6" ry="1.9" transform="rotate(-20 16 20.5)" {...S} strokeWidth={1.4} /></>),
  puzzle: (<><path d="M12.8 17.4h6.4v6.4h-6.4z" {...S} strokeWidth={1.5} /><path d="M16 16.1l4.5 4.5-4.5 4.5-4.5-4.5z" {...S} strokeWidth={1.5} /></>),
  strategy: <path d="M11.4 25v-7.4h2.1v1.9h1.5v-1.9h2v1.9h1.5v-1.9h2.1V25z" fill="currentColor" />,
  survival: <path d="M16 15.8v9.4M11.9 18.1l8.2 4.8M20.1 18.1l-8.2 4.8" {...S} />,
};

export function CategoryIcon({ id, className }: { id: CategoryId; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path d="M3.6 28 13.4 4.6h5.2L28.4 28" {...S} strokeWidth={2.1} />
      {EMBLEM[id]}
    </svg>
  );
}

export function StarIcon({ fill = 1, className }: { fill?: number; className?: string }) {
  const id = `s${Math.round(fill * 100)}`;
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="1" x2="0"><stop offset={fill} stopColor="currentColor" /><stop offset={fill} stopColor="currentColor" stopOpacity="0.24" /></linearGradient>
      </defs>
      <path fill={`url(#${id})`} d="M10 1.6l2.5 5.3 5.8.8-4.2 4 1 5.8L10 14.7l-5.1 2.8 1-5.8-4.2-4 5.8-.8z" />
    </svg>
  );
}
