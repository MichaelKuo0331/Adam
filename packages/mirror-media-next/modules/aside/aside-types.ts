export type AsideArticleImage = {
  resized?: Record<string, string> | null
  resizedWebp?: Record<string, string> | null
}

export type AsideArticle = {
  id: string
  slug: string
  title: string
  publishedDate: string
  style?: string | null
  heroImage?: AsideArticleImage | null
}
