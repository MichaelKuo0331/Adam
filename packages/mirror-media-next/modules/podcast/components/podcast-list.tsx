import { useEffect, useRef, useState } from 'react'

import type { Podcast } from '../podcast-types'

import PodcastCard from './podcast-card'

type PodcastListProps = {
  selectedPodcasts: Podcast[]
  allPodcasts: Podcast[]
  selectedAuthor: string
  onPodcastSelect: (podcast: Podcast) => void
  listeningPodcast: Podcast | null
}

export default function PodcastList({
  selectedPodcasts,
  allPodcasts,
  selectedAuthor,
  onPodcastSelect,
  listeningPodcast,
}: PodcastListProps) {
  const [visibleCount, setVisibleCount] = useState(12)
  const anchorRef = useRef<HTMLDivElement>(null)
  const isFiltered = selectedAuthor !== '' && selectedAuthor !== '全部'
  const podcasts = isFiltered ? selectedPodcasts : allPodcasts
  const hasMore = visibleCount < podcasts.length

  useEffect(() => setVisibleCount(12), [selectedAuthor])

  useEffect(() => {
    const anchor = anchorRef.current
    if (!anchor || !hasMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((count) => Math.min(count + 12, podcasts.length))
        }
      },
      { threshold: 0.5 }
    )
    observer.observe(anchor)
    return () => observer.disconnect()
  }, [hasMore, podcasts.length, visibleCount])

  if (podcasts.length === 0) {
    return (
      <p className="flex h-80 w-full items-center justify-center px-5 text-sm font-semibold text-black legacy-md:h-117.5 legacy-md:text-lg">
        {isFiltered
          ? `目前尚未有《${selectedAuthor}》的 Podcasts，請選擇其他作者`
          : '很抱歉，目前沒有 Podcasts 可以聆聽，請重新整理再試一次'}
      </p>
    )
  }

  return (
    <>
      <ul className="grid gap-y-5 legacy-md:grid-cols-2 legacy-md:gap-7 legacy-xl:grid-cols-4 legacy-xl:gap-x-4 legacy-xl:gap-y-7">
        {podcasts.slice(0, visibleCount).map((podcast) => (
          <PodcastCard
            key={podcast.guid}
            listeningPodcast={listeningPodcast}
            onPodcastSelect={onPodcastSelect}
            podcast={podcast}
          />
        ))}
      </ul>
      {hasMore && <div aria-hidden="true" className="h-px" ref={anchorRef} />}
    </>
  )
}
