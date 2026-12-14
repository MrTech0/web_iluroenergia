import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:shadow-[0_0_0_2px_var(--color-brand)] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'border border-brand-ink/25 bg-brand font-semibold text-ink shadow-xs hover:bg-brand/90',
        secondary:
          'border border-charcoal bg-charcoal font-semibold text-white shadow-xs hover:bg-charcoal/90',
        outline: 'border border-border-strong bg-surface text-ink hover:bg-surface-subtle',
        ghost: 'text-ink hover:bg-surface-subtle',
        link: 'text-brand-ink underline underline-offset-4 hover:text-ink',
      },
      size: {
        default: 'min-h-11 px-5 py-2.5 text-base',
        sm: 'min-h-11 px-4 py-2 text-sm',
        lg: 'min-h-12 px-6 py-3 text-base',
        icon: 'size-11 min-h-11 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

/**
 * Accessible button primitive enforcing WCAG 2.2 AA minimum 44px touch targets and palette contrast.
 */
export function Button({
  className,
  variant,
  size,
  asChild = false,
  type,
  ...props
}: ButtonProps): React.JSX.Element {
  if (asChild) {
    return (
      <Slot
        data-slot="button"
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }

  return (
    <button
      data-slot="button"
      type={type ?? 'button'}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
