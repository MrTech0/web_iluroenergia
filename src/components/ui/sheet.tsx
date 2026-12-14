import * as SheetPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Accessible slide-over modal sheet built on `@radix-ui/react-dialog`.
 */
export function Sheet({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Root>): React.JSX.Element {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

/**
 * Trigger button or element that opens the sheet dialog.
 */
export function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Trigger>): React.JSX.Element {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

/**
 * Declarative close trigger inside the sheet.
 */
export function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Close>): React.JSX.Element {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

/**
 * Portal wrapper for rendering the sheet at document body level.
 */
export function SheetPortal({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Portal>): React.JSX.Element {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

/**
 * Dimmed backdrop overlay behind the modal sheet.
 */
export function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>): React.JSX.Element {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn('fixed inset-0 z-50 bg-ink/60', className)}
      {...props}
    />
  );
}

export interface SheetContentProps extends React.ComponentProps<typeof SheetPrimitive.Content> {
  side?: 'right' | 'left';
  closeLabel?: string;
}

/**
 * Modal drawer content panel with focus trapping, Escape dismissal, and a 44px close button.
 */
export function SheetContent({
  className,
  children,
  side = 'right',
  closeLabel = 'Cerrar',
  ...props
}: SheetContentProps): React.JSX.Element {
  const sideClasses =
    side === 'left'
      ? 'inset-y-0 left-0 border-r border-border'
      : 'inset-y-0 right-0 border-l border-border';

  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        className={cn(
          'fixed z-50 flex size-full max-w-sm flex-col gap-6 overflow-y-auto bg-surface p-6 text-ink shadow-xl',
          sideClasses,
          className,
        )}
        {...props}
      >
        <div className="flex justify-end">
          <SheetPrimitive.Close
            aria-label={closeLabel}
            className="inline-flex size-11 min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-border-strong bg-surface text-ink transition-colors hover:bg-surface-subtle motion-reduce:transition-none"
          >
            <X aria-hidden="true" className="size-5" />
          </SheetPrimitive.Close>
        </div>
        {children}
      </SheetPrimitive.Content>
    </SheetPortal>
  );
}

/**
 * Header block for sheet title and description.
 */
export function SheetHeader({
  className,
  ...props
}: React.ComponentProps<'div'>): React.JSX.Element {
  return (
    <div data-slot="sheet-header" className={cn('flex flex-col gap-1.5', className)} {...props} />
  );
}

/**
 * Footer block for secondary actions inside the sheet.
 */
export function SheetFooter({
  className,
  ...props
}: React.ComponentProps<'div'>): React.JSX.Element {
  return (
    <div
      data-slot="sheet-footer"
      className={cn('mt-auto flex flex-col gap-3', className)}
      {...props}
    />
  );
}

/**
 * Accessible dialog title required by screen readers and Radix Dialog.
 */
export function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title>): React.JSX.Element {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn('font-display text-xl font-bold text-ink', className)}
      {...props}
    />
  );
}

/**
 * Accessible dialog description for assistive technologies.
 */
export function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>): React.JSX.Element {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn('text-sm text-ink-muted', className)}
      {...props}
    />
  );
}
