import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '@/lib/utils';

export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs leading-snug font-semibold',
  {
    variants: {
      variant: {
        default: 'border-brand-ink/25 bg-brand-soft text-brand-ink',
        secondary: 'border-border bg-surface-subtle text-ink',
        eco: 'border-eco/25 bg-surface-subtle text-eco',
        dark: 'border-charcoal bg-charcoal text-white',
        outline: 'border-border-strong bg-surface text-ink',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.ComponentProps<'span'>, VariantProps<typeof badgeVariants> {}

/**
 * Accessible status/category pill adhering to WCAG 2.2 AA foreground/background ratios.
 */
export function Badge({ className, variant, ...props }: BadgeProps): React.JSX.Element {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
