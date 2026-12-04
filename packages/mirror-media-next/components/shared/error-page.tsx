import { type ReactNode } from 'react'
import { useRouter } from 'next/router'

import { Button } from '@/components/ui/button'

type ErrorPageProps = {
  // An HTTP status code, so only for server-rendered error pages. A client-side
  // error has no status: the response was already 200 by the time it happened.
  code?: ReactNode
  message: ReactNode
  showRetry?: boolean
  showGoHome?: boolean
}

export default function ErrorPage({
  code,
  message,
  showRetry,
  showGoHome,
}: ErrorPageProps) {
  const router = useRouter()
  // Hidden on the home page, where it would just navigate to the same broken route.
  const canGoHome = showGoHome && router.pathname !== '/'

  return (
    <div className="flex h-screen flex-col items-center bg-[#f2f2f2]">
      <div className="mt-35 flex w-65 flex-col items-center text-[#61b8c6]">
        {code ? (
          <h1 className="text-[128px] leading-[1.2] font-normal">{code}</h1>
        ) : null}
        <p className="text-2xl leading-normal font-medium">{message}</p>
        {(showRetry || canGoHome) && (
          <div className="mt-6 flex gap-3">
            {showRetry && (
              <Button
                className="h-auto rounded-[38px] border-[#61b8c6] bg-[#61b8c6] px-5 py-2 text-base leading-normal font-medium text-white duration-100 ease-in hover:border-[#4c9aa6] hover:bg-[#4c9aa6]"
                type="button"
                onClick={() => window.location.reload()}
                variant="ghost"
              >
                重新整理
              </Button>
            )}
            {canGoHome && (
              <Button
                className="h-auto rounded-[38px] border-[#61b8c6] bg-transparent px-5 py-2 text-base leading-normal font-medium text-[#61b8c6] duration-100 ease-in hover:bg-white"
                type="button"
                onClick={() => router.push('/')}
                variant="ghost"
              >
                回首頁
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
