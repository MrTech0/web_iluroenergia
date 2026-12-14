import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * High-contrast surface container card wired to `--color-surface` and `--color-border`.
 */
export function Card({ className, ...props }: React.ComponentProps<'div'>): React.JSX.Element {
  return (
    <div
      data-slot="card"
      className={cn('rounded-xl border border-border bg-surface text-ink shadow-xs', className)}
      {...props}
    />
  );
}

/**
 * Card header section with vertical spacing for titles, badges, and descriptions.
 */
export function CardHeader({
  className,
  ...props
}: React.ComponentProps<'div'>): React.JSX.Element {
  return (
    <div data-slot="card-header" className={cn('flex flex-col gap-2 p-6', className)} {...props} />
  );
}

/**
 * Card title container; compose semantic heading tags inside or via `asChild` when needed.
 */
export function CardTitle({ className, ...props }: React.ComponentProps<'div'>): React.JSX.Element {
  return (
    <div
      data-slot="card-title"
      className={cn('font-display text-lg leading-snug font-semibold text-ink', className)}
      {...props}
    />
  );
}

/**
 * Card descriptive text styled with WCAG AA muted ink contrast.
 */
export function CardDescription({
  className,
  ...props
}: React.ComponentProps<'div'>): React.JSX.Element {
  return (
    <div
      data-slot="card-description"
      className={cn('text-sm leading-relaxed text-ink-muted', className)}
      {...props}
    />
  );
}

/**
 * Card main content area.
 */
export function CardContent({
  className,
  ...props
}: React.ComponentProps<'div'>): React.JSX.Element {
  return <div data-slot="card-content" className={cn('px-6 pb-6', className)} {...props} />;
}

/**
 * Card footer action bar.
 */
export function CardFooter({
  className,
  ...props
}: React.ComponentProps<'div'>): React.JSX.Element {
  return (
    <div
      data-slot="card-footer"
      className={cn('flex flex-wrap items-center gap-3 px-6 pb-6', className)}
      {...props}
    />
  );
}
