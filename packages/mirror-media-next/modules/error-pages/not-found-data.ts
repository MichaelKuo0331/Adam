import axios from 'axios'
import { z } from 'zod'

import { API_TIMEOUT, URL_STATIC_404_POPULAR_NEWS } from '@/config/index.mjs'
import { monitorZodSafeParse } from '@/utils/zod-monitor'

const imageSourcesSchema = z
  .record(z.string().nullish())
  .transform((sources) =>
    Object.fromEntries(
      Object.entries(sources).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string'
      )
    )
  )
const popularNewsPostSchema = z.object({
  id: z.string(),
  slug: z.string().min(1),
  title: z.string(),
  heroImage: z
    .object({
      resized: imageSourcesSchema.nullish(),
      resizedWebp: imageSourcesSchema.nullish(),
    })
    .nullish()
    .catch(undefined),
  brief: z
    .object({ blocks: z.array(z.object({ text: z.string().optional() })) })
    .nullish()
    .catch(undefined),
})

export type NotFoundPopularPost = z.infer<typeof popularNewsPostSchema>

export function normalizeNotFoundRecommendations(
  input: unknown
): NotFoundPopularPost[] {
  const list = monitorZodSafeParse(z.array(z.unknown()), input, {
    boundary: 'gcs-static-json:404_popular_news',
    schemaName: 'notFoundPopularNewsList',
  })
  if (!list.success) return []

  const posts: NotFoundPopularPost[] = []
  for (const item of list.data) {
    const post = monitorZodSafeParse(popularNewsPostSchema, item, {
      boundary: 'gcs-static-json:404_popular_news',
      schemaName: 'notFoundPopularPost',
    })
    if (post.success) posts.push(post.data)
    if (posts.length === 6) break
  }
  return posts
}

export async function fetchNotFoundRecommendations(): Promise<
  NotFoundPopularPost[]
> {
  const response = await axios.get<unknown>(URL_STATIC_404_POPULAR_NEWS, {
    timeout: API_TIMEOUT,
  })
  return normalizeNotFoundRecommendations(response.data)
}
