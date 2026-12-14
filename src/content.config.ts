import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const wiki = defineCollection({
  loader: glob({ base: './src/content/wiki', pattern: '**/*.md' }),
  schema: z.object({
    translationKey: z.string().min(1),
    lang: z.enum(['es', 'ca']),
    slug: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    category: z.enum(['facturas', 'reactiva', 'solar', 'mercado']),
    audience: z.enum(['todos', 'pymes', 'particulares']),
    readingTimeMinutes: z.number().int().positive(),
    publishedAt: z.string().min(1),
    updatedAt: z.string().min(1),
    keyTakeaways: z.array(z.string().min(1)).min(2),
    faqs: z
      .array(
        z.object({
          question: z.string().min(1),
          answer: z.string().min(1),
        }),
      )
      .min(1),
  }),
});

export const collections = { wiki };
