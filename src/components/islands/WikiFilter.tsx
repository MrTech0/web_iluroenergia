import { ArrowRight, Check, Clock } from 'lucide-react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import type { SiteDictionary } from '@/i18n/locales/types';
import { cn } from '@/lib/utils';

export type WikiCategory = 'facturas' | 'reactiva' | 'solar' | 'mercado';
export type WikiAudience = 'todos' | 'pymes' | 'particulares';

export interface WikiIndexItem {
  slug: string;
  href: string;
  title: string;
  description: string;
  category: WikiCategory;
  audience: WikiAudience;
  readingTimeMinutes: number;
  categoryLabel: string;
  audienceLabel: string;
}

export type WikiFilterLabels = SiteDictionary['wikiPage']['filter'] & {
  readArticleLabel: string;
  minuteReadSuffix: string;
};

export interface WikiFilterProps {
  articles: readonly WikiIndexItem[];
  labels: WikiFilterLabels;
  className?: string;
}

const AUDIENCE_KEYS: readonly WikiAudience[] = ['todos', 'pymes', 'particulares'];
const CATEGORY_KEYS: readonly (WikiCategory | 'all')[] = [
  'all',
  'facturas',
  'reactiva',
  'solar',
  'mercado',
];

/**
 * Interactive Wiki index filter supporting audience/category combination with live result count
 * announcements (`aria-live="polite"`) and keyboard-accessible reset on empty results.
 */
export function WikiFilter({ articles, labels, className }: WikiFilterProps): React.JSX.Element {
  const [selectedAudience, setSelectedAudience] = React.useState<WikiAudience>('todos');
  const [selectedCategory, setSelectedCategory] = React.useState<WikiCategory | 'all'>('all');

  const audienceLegendId = React.useId();
  const categoryLegendId = React.useId();
  const statusId = React.useId();

  const filteredArticles = articles.filter((article) => {
    const matchesAudience =
      selectedAudience === 'todos' ||
      article.audience === selectedAudience ||
      article.audience === 'todos';
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    return matchesAudience && matchesCategory;
  });

  const countText =
    filteredArticles.length === 1
      ? `1 ${labels.resultsCountSingular}`
      : `${filteredArticles.length} ${labels.resultsCountPlural}`;

  function handleReset(): void {
    setSelectedAudience('todos');
    setSelectedCategory('all');
  }

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
        <fieldset className="m-0 border-0 p-0" aria-labelledby={audienceLegendId}>
          <legend id={audienceLegendId} className="mb-2 text-sm font-semibold text-ink">
            {labels.audienceLabel}
          </legend>
          <div className="flex flex-wrap gap-2">
            {AUDIENCE_KEYS.map((key) => {
              const isSelected = selectedAudience === key;
              return (
                <Button
                  key={key}
                  type="button"
                  size="sm"
                  variant={isSelected ? 'default' : 'outline'}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedAudience(key)}
                >
                  {isSelected && <Check aria-hidden="true" className="size-4" />}
                  <span>{labels.audiences[key]}</span>
                </Button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="m-0 border-0 p-0" aria-labelledby={categoryLegendId}>
          <legend id={categoryLegendId} className="mb-2 text-sm font-semibold text-ink">
            {labels.categoryLabel}
          </legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_KEYS.map((key) => {
              const isSelected = selectedCategory === key;
              const label = key === 'all' ? labels.allCategoriesLabel : labels.categories[key];
              return (
                <Button
                  key={key}
                  type="button"
                  size="sm"
                  variant={isSelected ? 'default' : 'outline'}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(key)}
                >
                  {isSelected && <Check aria-hidden="true" className="size-4" />}
                  <span>{label}</span>
                </Button>
              );
            })}
          </div>
        </fieldset>

        <output
          id={statusId}
          aria-live="polite"
          aria-atomic="true"
          className="block text-sm font-medium text-ink-muted"
        >
          {countText}
        </output>
      </div>

      {filteredArticles.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-start gap-4 p-6">
            <p className="m-0 text-base text-ink-muted">{labels.emptyStateText}</p>
            <Button type="button" variant="outline" onClick={handleReset}>
              {labels.resetLabel}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {filteredArticles.map((article) => (
            <li key={article.slug}>
              <article className="h-full">
                <Card className="flex h-full flex-col">
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="default">{article.categoryLabel}</Badge>
                      <Badge variant="secondary">{article.audienceLabel}</Badge>
                    </div>
                    <h3 className="m-0 font-display text-lg leading-snug font-semibold text-ink">
                      {article.title}
                    </h3>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-between gap-4">
                    <p className="m-0 text-sm leading-relaxed text-ink-muted">
                      {article.description}
                    </p>
                    <p className="m-0 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                      <Clock aria-hidden="true" className="size-3.5 shrink-0" />
                      <span>
                        {article.readingTimeMinutes} {labels.minuteReadSuffix}
                      </span>
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button asChild variant="outline" size="sm" className="w-full justify-between">
                      <a
                        href={article.href}
                        aria-label={`${labels.readArticleLabel}: ${article.title}`}
                      >
                        <span>{labels.readArticleLabel}</span>
                        <ArrowRight aria-hidden="true" className="size-4" />
                      </a>
                    </Button>
                  </CardFooter>
                </Card>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
