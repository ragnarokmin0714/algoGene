import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

/** 檔名帶語言，例如 README.zh-TW.md；id 就是去掉 .md 的路徑 */
const documents = (base: string, pattern: string) =>
  glob({ base, pattern, generateId: ({ entry }) => entry.replace(/\.md$/, '') })

const course = defineCollection({
  loader: documents('./course', '*/*.md'),
  schema: z.object({
    title: z.string(),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    order: z.number().int().positive(),
    summary: z.string(),
    /** 這一章的改寫題 */
    problems: z.array(z.string()).default([]),
  }),
})

const statements = defineCollection({
  loader: documents('./problems', '*/*/README.*.md'),
  schema: z.object({ title: z.string(), summary: z.string(), topics: z.array(z.string()).min(1) }),
})

const hints = defineCollection({ loader: documents('./problems', '*/*/hints.*.md') })
const analyses = defineCollection({ loader: documents('./problems', '*/*/solutions/analysis.*.md') })

export const collections = { course, statements, hints, analyses }
