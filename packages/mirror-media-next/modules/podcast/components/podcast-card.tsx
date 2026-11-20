import { useState } from 'react'
import CustomImage from '@readr-media/react-image'
import dayjs from 'dayjs'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Typography } from '@/components/ui/typography'
import { DEFAULT_OG_IMAGE_URL } from '@/constants'

import type { Podcast } from '../podcast-types'

import styles from './podcast.module.css'
import PodcastModal from './podcast-modal'

type PodcastCardProps = {
  podcast: Podcast
  listeningPodcast: Podcast | null
  onPodcastSelect: (podcast: Podcast) => void
}

export default function PodcastCard({
  podcast,
  listeningPodcast,
  onPodcastSelect,
}: PodcastCardProps) {
  const [showModal, setShowModal] = useState(false)
  const isSelected = listeningPodcast?.guid === podcast.guid

  return (
    <li className="group relative flex w-full flex-col overflow-hidden bg-mm-neutral-100 legacy-md:min-h-125 legacy-md:w-61 legacy-md:shadow-[0_4px_4px_rgb(0_0_0/0.25)]">
      <div className="h-7 shrink-0 bg-mm-second-500 legacy-md:h-5" />
      <div className="relative aspect-square shrink-0 legacy-md:h-61">
        <CustomImage
          defaultImage={DEFAULT_OG_IMAGE_URL}
          images={{ original: podcast.heroImage }}
          loadingImage="/images-next/loading.gif"
          rwd={{
            mobile: '100vw',
            tablet: '244px',
            desktop: '244px',
            default: '244px',
          }}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-black/50 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 ${isSelected ? 'opacity-100' : 'opacity-0'}`}
        >
          <span
            className={`size-7 rounded-full bg-[url('/images-next/play-icon.svg')] bg-cover opacity-90 ${isSelected ? styles.pulse : ''}`}
          />
        </div>
      </div>
      <div className="bg-mm-neutral-100 px-12 py-3 legacy-md:px-3">
        <Typography
          as="h2"
          className="line-clamp-3 legacy-md:min-h-[3lh]"
          variant="h5"
        >
          {podcast.title}
        </Typography>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm font-medium text-[#ffa011]">
            {podcast.duration}
          </span>
          <Badge variant="solid-second">節目介紹</Badge>
        </div>
      </div>
      <div className="mt-auto px-12 pt-3 pb-2 legacy-md:px-3 legacy-md:pt-7">
        <p className="text-sm leading-5 text-black">主持人</p>
        <p className="text-base leading-6 font-semibold text-black">
          {podcast.author}
        </p>
        <p className="mt-2 text-xs leading-4 text-mm-neutral-500">
          {dayjs(podcast.published).format('ddd, DD MMM YYYY HH:mm:ss')}
        </p>
      </div>
      <Button
        aria-label={`收聽與查看節目介紹：${podcast.title}`}
        className="absolute inset-0 size-full rounded-none bg-transparent p-0 hover:bg-transparent focus-visible:-outline-offset-2"
        onClick={() => {
          setShowModal(true)
          onPodcastSelect(podcast)
        }}
        type="button"
        variant="ghost"
      />
      {showModal && (
        <PodcastModal onClose={() => setShowModal(false)} podcast={podcast} />
      )}
    </li>
  )
}
