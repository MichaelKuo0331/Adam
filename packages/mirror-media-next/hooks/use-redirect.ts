import { useCallback } from 'react'
import { useRouter } from 'next/router'

import { SITE_BASE_PATH } from '@/config/index.mjs'
import { getLoginDestination } from '@/utils/login-destination'

export default function useRedirect() {
  const router = useRouter()

  const redirect = useCallback(() => {
    if (!router.isReady) {
      return
    }
    const destination = getLoginDestination(
      router.query,
      window.location.origin,
      SITE_BASE_PATH
    )

    // TODO: there are some prviledged pages under construction,
    // so we can't use router.replace
    window.location.replace(destination)
  }, [router])

  return { redirect }
}
