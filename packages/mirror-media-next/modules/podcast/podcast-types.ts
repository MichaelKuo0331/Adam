// Marks the player so the description can tell when focus moves into it.
export const PODCAST_PLAYER_SLOT = 'podcast-player'

type PodcastEnclosure = {
  file_size: number
  mime_type: string
  url: string
}

type Podcast = {
  author: string
  description: string
  duration: string
  enclosures: PodcastEnclosure[]
  guid: string
  heroImage: string
  link: string
  published: string
  title: string
}

export type { Podcast, PodcastEnclosure }
