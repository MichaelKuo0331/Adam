import { SITE_URL } from '@/config/index.mjs'

import type { ArticleListItemData } from '../list-article-types'

type ItemListJsonLdProps = {
  items: ArticleListItemData[]
  totalCount: number
}

export function ItemListJsonLd({ items, totalCount }: ItemListJsonLdProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    numberOfItems: totalCount,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'NewsArticle',
        url: `https://${SITE_URL}/${item.type === 'external' ? 'external' : 'story'}/${item.slug}`,
        headline: item.title,
        image:
          item.heroImage?.resized?.w800 ?? item.heroImage?.resized?.original,
        dateCreated: item.publishedDate,
      },
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
