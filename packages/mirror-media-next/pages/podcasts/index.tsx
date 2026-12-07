import { useRef, useState } from 'react'
import type { GetServerSideProps } from 'next'

import { PageShell } from '@/components/shell/page-shell'
import { Typography } from '@/components/ui/typography'
import { ENV } from '@/config/index.mjs'
import AudioPlayer from '@/modules/podcast/components/audio-player'
import Dropdown from '@/modules/podcast/components/author-select-dropdown'
import PodcastList from '@/modules/podcast/components/podcast-list'
import PodcastModal from '@/modules/podcast/components/podcast-modal'
import { fetchPodcastList } from '@/modules/podcast/podcast-data'
import type { Podcast } from '@/modules/podcast/podcast-types'
import { getLogTraceObject } from '@/utils'
import type { ShellHeaderData } from '@/utils/api'
import { fetchShellHeaderData } from '@/utils/api'
import { setPageCache } from '@/utils/cache-setting'
import { processSettledResult } from '@/utils/response-processor'

type PodcastPageProps = {
  headerData: ShellHeaderData
  podcastListData: Podcast[]
}

type PodcastResponse = Awaited<ReturnType<typeof fetchPodcastList>>

const ALL_AUTHORS = '全部'

const AUTHORS = [
  ALL_AUTHORS,
  '鏡週刊理財組',
  '鏡週刊調查組',
  '鏡週刊社會組',
  '鏡週刊人物組',
  '鏡週刊財經組',
  '鏡週刊美食旅遊組',
  '鏡週刊娛樂產業組',
  '鏡週刊財經人物組',
  '鏡車誌',
  '鏡錶誌',
]

function groupPodcastsByAuthor(podcasts: Podcast[]): Record<string, Podcast[]> {
  return podcasts.reduce<Record<string, Podcast[]>>((grouped, podcast) => {
    const podcastsForAuthor = grouped[podcast.author] ?? []

    return {
      ...grouped,
      [podcast.author]: podcastsForAuthor.concat(podcast),
    }
  }, {})
}

export default function PodcastPage({
  headerData,
  podcastListData,
}: PodcastPageProps) {
  const [selectedPodcasts, setSelectedPodcasts] = useState<Podcast[]>([])
  const [selectedAuthor, setSelectedAuthor] = useState('')
  const [listeningPodcast, setListeningPodcast] = useState<Podcast | null>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)
  const [playRequest, setPlayRequest] = useState(0)

  const groupedPodcasts = groupPodcastsByAuthor(podcastListData)

  function selectPodcast(podcast: Podcast) {
    setListeningPodcast(podcast)
    setIsDescriptionOpen(true)
    setPlayRequest((request) => request + 1)
  }

  function displayPodcastsByAuthor(author: string) {
    setSelectedAuthor(author)

    if (author === ALL_AUTHORS) {
      setSelectedPodcasts(podcastListData)
      return
    }

    setSelectedPodcasts(groupedPodcasts[author] ?? [])
  }

  return (
    <div
      ref={pageRef}
      className="isolate [&_[data-slot=back-to-top]]:z-(--mm-z-shell-popover)"
    >
      <PageShell head={{ title: 'Podcasts' }} headerData={headerData}>
        <main className="mx-auto w-full pb-mm-4xl legacy-md:w-[516px] legacy-xl:w-[1024px]">
          <div className="flex w-full items-center justify-between px-mm-xl py-[15px] legacy-md:px-0 legacy-md:py-mm-2xl">
            <Typography
              as="h1"
              className="legacy-md:text-mm-h4 legacy-xl:text-mm-h2"
              variant="h6"
            >
              Podcasts
            </Typography>
            <Dropdown
              authors={AUTHORS}
              displayPodcastsByAuthor={displayPodcastsByAuthor}
            />
          </div>
          <PodcastList
            allPodcasts={podcastListData}
            listeningPodcast={listeningPodcast}
            onPodcastSelect={selectPodcast}
            selectedAuthor={selectedAuthor}
            selectedPodcasts={selectedPodcasts}
          />
          {listeningPodcast && (
            <AudioPlayer
              key={listeningPodcast.guid}
              isDescriptionOpen={isDescriptionOpen}
              listeningPodcast={listeningPodcast}
              playRequest={playRequest}
            />
          )}
          {isDescriptionOpen && listeningPodcast && (
            <PodcastModal
              onClose={() => setIsDescriptionOpen(false)}
              podcast={listeningPodcast}
              portalContainer={pageRef}
            />
          )}
        </main>
      </PageShell>
    </div>
  )
}

export const getServerSideProps = (async ({ req, res }) => {
  if (ENV === 'prod') {
    setPageCache(
      res,
      {
        cachePolicy: 'max-age',
        cacheTime: 600,
        sharedCacheTime: 600,
      },
      req.url
    )
  } else {
    setPageCache(res, { cachePolicy: 'no-store' }, req.url)
  }

  const globalLogFields: Record<string, unknown> = {
    ...getLogTraceObject(req),
  }
  const [headerData, [podcastResponse]] = await Promise.all([
    fetchShellHeaderData({ logFields: globalLogFields }),
    Promise.allSettled([fetchPodcastList()]),
  ])

  const podcastListData = processSettledResult<PodcastResponse, Podcast[]>(
    podcastResponse,
    (podcasts) => podcasts ?? [],
    'Error occurs while getting podcast list in podcasts page',
    globalLogFields
  )

  if (podcastListData.length === 0) {
    return { notFound: true }
  }

  return {
    props: {
      headerData,
      podcastListData,
    },
  }
}) satisfies GetServerSideProps<PodcastPageProps>
