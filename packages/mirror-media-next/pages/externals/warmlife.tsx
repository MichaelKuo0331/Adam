import type { GetServerSideProps } from 'next'
import dynamic from 'next/dynamic'

import client from '@/apollo/apollo-client'
import { fetchExternalCounts } from '@/apollo/query/externals'
import FullScreenAds from '@/components/ads/full-screen-ads'
import GPTMbStAd from '@/components/ads/gpt/gpt-mb-st-ad'
import { GPT_Placeholder } from '@/components/ads/gpt/gpt-placeholder'
import { PageShell } from '@/components/shell/page-shell'
import { Typography } from '@/components/ui/typography'
import { ENV } from '@/config/index.mjs'
import { Z_INDEX } from '@/constants'
import { useDisplayAd } from '@/hooks/useDisplayAd'
import WarmlifeArticles from '@/modules/externals/components/warmlife-articles'
import type { ExternalListItemSource } from '@/modules/externals/externals-data'
import { getLogTraceObject } from '@/utils'
import { getPageKeyByPartnerShowOnIndex } from '@/utils/ad'
import { fetchShellHeaderData, type ShellHeaderData } from '@/utils/api'
import { fetchExternalsWhichPartnerIsNotShowOnIndex } from '@/utils/api/externals'
import { setPageCache } from '@/utils/cache-setting'
import { processSettledResult } from '@/utils/response-processor'

const GPTAd = dynamic(() => import('@/components/ads/gpt/gpt-ad'), {
  ssr: false,
})
const RENDER_PAGE_SIZE = 12

type WarmlifePageProps = {
  warmLifeData: ExternalListItemSource[]
  warmLifeDataCount: number
  headerData: ShellHeaderData
}

export default function Warmlife({
  warmLifeData,
  warmLifeDataCount,
  headerData,
}: WarmlifePageProps) {
  const { shouldShowAd, isLogInProcessFinished } = useDisplayAd()
  const pageKey = getPageKeyByPartnerShowOnIndex(
    warmLifeData[0]?.partner?.showOnIndex === true
  )

  return (
    <PageShell head={{ title: '暖流相關報導' }} headerData={headerData}>
      <main className="mx-auto w-80 max-w-full legacy-md:w-168 legacy-xl:w-256">
        <GPT_Placeholder
          shouldShowAd={shouldShowAd}
          isLogInProcessFinished={isLogInProcessFinished}
        >
          {shouldShowAd && (
            <GPTAd adKey="HD" className="h-auto w-full" pageKey={pageKey} />
          )}
        </GPT_Placeholder>
        <Typography
          as="h1"
          className="mt-5 mb-4 ml-4 text-mm-base-500 legacy-md:mt-5 legacy-md:mb-6 legacy-md:ml-0 legacy-md:text-mm-h4 legacy-xl:mt-6 legacy-xl:mb-7 legacy-xl:text-mm-h2"
          variant="h6"
        >
          暖流
        </Typography>
        <WarmlifeArticles
          count={warmLifeDataCount}
          posts={warmLifeData}
          renderPageSize={RENDER_PAGE_SIZE}
        />
        {shouldShowAd && (
          <div
            className="fixed inset-x-0 bottom-0 mx-auto h-auto w-full legacy-xl:hidden"
            style={{ zIndex: Z_INDEX.coverHeader }}
          >
            <GPTMbStAd pageKey={pageKey} />
          </div>
        )}
        {shouldShowAd && <FullScreenAds />}
      </main>
    </PageShell>
  )
}

export const getServerSideProps = (async ({ req, res }) => {
  setPageCache(
    res,
    ENV === 'prod'
      ? {
          cachePolicy: 'max-age',
          cacheTime: 600,
          sharedCacheTime: 600,
          staleWhileRevalidate: 3600,
        }
      : { cachePolicy: 'no-store' },
    req.url
  )

  const logFields: Record<string, unknown> = { ...getLogTraceObject(req) }
  const responses = await Promise.allSettled([
    fetchShellHeaderData({ logFields }),
    fetchExternalsWhichPartnerIsNotShowOnIndex(1, RENDER_PAGE_SIZE),
    client.query({
      query: fetchExternalCounts,
      variables: { filter: { partner: { showOnIndex: { equals: false } } } },
    }),
  ])

  const headerData = processSettledResult(
    responses[0],
    (data) =>
      data ?? {
        flashNewsData: [],
        navigationData: [],
        sectionPostsData: {},
        topicsData: [],
      },
    'Error occurs while getting header data in externals warmlife page',
    logFields
  )
  const warmLifeData = processSettledResult(
    responses[1],
    (result) => result?.data.externals ?? null,
    'Error occurs while getting external posts in externals warmlife page',
    logFields
  )
  if (!warmLifeData) return { notFound: true }
  const warmLifeDataCount = processSettledResult(
    responses[2],
    (result) => result?.data.externalsCount ?? 0,
    'Error occurs while getting warmLifeDataCount in externals warmlife page',
    logFields
  )

  return { props: { headerData, warmLifeData, warmLifeDataCount } }
}) satisfies GetServerSideProps<WarmlifePageProps>
