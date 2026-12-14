import * as TabsPrimitive from '@radix-ui/react-tabs';
import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Accessible Radix Tabs root container.
 */
export function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>): React.JSX.Element {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn('flex flex-col gap-3', className)}
      {...props}
    />
  );
}

/**
 * Tab list container with subtle surface styling and wrap-safe layout for 320px reflow.
 */
export function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>): React.JSX.Element {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        'inline-flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-border bg-surface-subtle p-1.5',
        className,
      )}
      {...props}
    />
  );
}

/**
 * Tab button enforcing >=44px touch height and non-color active border underline (WCAG 1.4.1).
 */
export function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>): React.JSX.Element {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-md border-b-2 border-b-transparent px-4 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink focus-visible:shadow-[0_0_0_2px_var(--color-brand)] disabled:pointer-events-none disabled:opacity-50 data-[state=active]:border-b-ink data-[state=active]:bg-surface data-[state=active]:font-semibold data-[state=active]:text-ink data-[state=active]:shadow-xs motion-reduce:transition-none',
        className,
      )}
      {...props}
    />
  );
}

/**
 * Associated tab panel region.
 */
export function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>): React.JSX.Element {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn('text-base text-ink', className)}
      {...props}
    />
  );
}
