import * as React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { FaqItemCopy } from '@/i18n/locales/types';
import { cn } from '@/lib/utils';

export interface FaqAccordionProps {
  items: readonly FaqItemCopy[];
  defaultOpenId?: string;
  headingLevel?: 'h2' | 'h3' | 'h4';
  className?: string;
}

/**
 * Accessible FAQ disclosure list built on Radix Accordion supporting Enter/Space toggling
 * and non-exclusive comparison across multiple questions.
 */
export function FaqAccordion({
  items,
  defaultOpenId,
  headingLevel = 'h3',
  className,
}: FaqAccordionProps): React.JSX.Element {
  const instancePrefix = React.useId();

  return (
    <Accordion
      type="multiple"
      defaultValue={defaultOpenId ? [defaultOpenId] : []}
      className={cn('rounded-xl border border-border bg-surface px-6', className)}
    >
      {items.map((item) => (
        <AccordionItem
          key={`${instancePrefix}-${item.id}`}
          value={item.id}
          className="last:border-b-0"
        >
          <AccordionTrigger headingLevel={headingLevel}>{item.question}</AccordionTrigger>
          <AccordionContent>
            <p className="m-0">{item.answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
