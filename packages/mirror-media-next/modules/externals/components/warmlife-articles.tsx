import { Fragment } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import CustomImage from '@readr-media/react-image'

import InfiniteScrollList from '@/components/infinite-scroll-list'
import { Link } from '@/components/ui/link'
import { Typography } from '@/components/ui/typography'
import { DEFAULT_OG_IMAGE_URL } from '@/constants'
import { useDisplayAd } from '@/hooks/useDisplayAd'
import LoadingPage from '@/public/images-next/loading_page.gif'
import { transformTimeDataIntoDotFormat } from '@/utils'
import {
  getMicroAdUnitId,
  getPageKeyByPartnerShowOnIndex,
  needInsertMicroAdAfter,
} from '@/utils/ad'
import { fetchExternalsWhichPartnerIsNotShowOnIndex } from '@/utils/api/externals'
import {
  getExternalPartnerColor,
  getExternalSectionTitle,
} from '@/utils/external'

import type { ExternalListItemSource } from '../externals-data'

const GPTAd = dynamic(() => import('@/components/ads/gpt/gpt-ad'), {
  ssr: false,
})
const MicroAd = dynamic(
  () => import('@/components/ads/micro-ad/micro-ad-with-label'),
  { ssr: false }
)

function WarmlifeCard({ item }: { item: ExternalListItemSource }) {
  return (
    <Link
      className="block w-full text-lg"
      href={`/external/${item.slug ?? ''}`}
      variant="plain"
    >
      <div className="relative h-53.5 w-full legacy-xl:h-36.75">
        <CustomImage
          alt={item.title ?? ''}
          defaultImage={DEFAULT_OG_IMAGE_URL}
          images={{ original: item.thumb || DEFAULT_OG_IMAGE_URL }}
          loadingImage="/images-next/loading.gif"
          rwd={{
            mobile: '320px',
            tablet: '320px',
            desktop: '220px',
            default: '320px',
          }}
        />
        {item.partner && (
          <span
            className="absolute bottom-0 left-0 p-2 text-base font-light text-white legacy-md:px-5 legacy-md:py-1 legacy-md:text-lg legacy-md:font-semibold"
            style={{
              backgroundColor: getExternalPartnerColor(item.partner) || 'black',
            }}
          >
            {getExternalSectionTitle(item.partner)}
          </span>
        )}
      </div>
      <div className="mx-5 mt-5 mb-9 legacy-md:mb-5 legacy-xl:mx-2 legacy-xl:mt-2 legacy-xl:mb-10">
        <Typography
          as="h2"
          className="line-clamp-3 text-mm-base-500 legacy-md:h-[3lh]"
          variant="h5"
        >
          {item.title}
        </Typography>
        <p className="mt-2 -mb-2 text-sm leading-[14px] text-[#9cb7c6]">
          {transformTimeDataIntoDotFormat(item.publishedDate ?? '')}
        </p>
        <p className="mt-5 line-clamp-3 text-base text-[#979797] legacy-md:mt-4 legacy-xl:mt-5 legacy-xl:line-clamp-4">
          {item.brief}
        </p>
      </div>
    </Link>
  )
}

function WarmlifeList({ posts }: { posts: ExternalListItemSource[] }) {
  const { shouldShowAd } = useDisplayAd()
  const splitAt = shouldShowAd ? 9 : 12
  const gridClass =
    'grid grid-cols-[320px] justify-center gap-y-5 legacy-md:grid-cols-[repeat(2,320px)] legacy-md:gap-x-8 legacy-xl:grid-cols-[repeat(4,220px)] legacy-xl:gap-x-12 legacy-xl:gap-y-9'

  return (
    <>
      <div className={gridClass}>
        {posts.slice(0, splitAt).map((post, index) => {
          const unitId = getMicroAdUnitId(index, 'LISTING', 'RWD')
          return (
            <Fragment key={post.id}>
              <WarmlifeCard item={post} />
              {shouldShowAd && needInsertMicroAdAfter(index) && unitId && (
                <MicroAd microAdType="LISTING" unitId={unitId} />
              )}
            </Fragment>
          )
        })}
      </div>
      {shouldShowAd && (
        <GPTAd
          adKey="FT"
          className="mx-auto my-5 h-auto w-full legacy-xl:my-[35px]"
          pageKey={getPageKeyByPartnerShowOnIndex(
            posts[0]?.partner?.showOnIndex === true
          )}
        />
      )}
      <div className={gridClass}>
        {posts.slice(splitAt).map((post) => (
          <WarmlifeCard item={post} key={post.id} />
        ))}
      </div>
    </>
  )
}

type WarmlifeArticlesProps = {
  posts: ExternalListItemSource[]
  count: number
  renderPageSize: number
}

export default function WarmlifeArticles({
  posts,
  count,
  renderPageSize,
}: WarmlifeArticlesProps) {
  async function fetchPage(page: number) {
    try {
      const result = await fetchExternalsWhichPartnerIsNotShowOnIndex(
        page,
        renderPageSize
      )
      return result.data.externals ?? []
    } catch (error) {
      console.error(error)
      return []
    }
  }

  return (
    <InfiniteScrollList
      fetchCount={Math.ceil(count / (renderPageSize * 2))}
      fetchListInPage={fetchPage}
      initialList={posts}
      loader={
        <div className="mx-auto mt-5 pb-5 text-center legacy-xl:mt-16 legacy-xl:pb-16">
          <Image alt="載入更多文章" className="mx-auto" src={LoadingPage} />
        </div>
      }
      renderAmount={renderPageSize}
    >
      {(renderList) => (
        // 共用捲動元件的回呼宣告為 Object[]；此處只會傳入外部文章資料。
        <WarmlifeList posts={renderList as ExternalListItemSource[]} />
      )}
    </InfiniteScrollList>
  )
}
