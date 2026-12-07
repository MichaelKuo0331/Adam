import { useCallback } from 'react'
import { useRouter } from 'next/router'

import { SITE_BASE_PATH } from '@/config/index.mjs'

import { getAuthenticationDestination } from './authentication-redirect'

export default function useRedirect() {
  const router = useRouter()

  const redirect = useCallback(() => {
    if (!router.isReady) {
      return
    }
    const destination = getAuthenticationDestination(
      router.query,
      window.location.origin,
      SITE_BASE_PATH
    )

    // TODO: there are some privileged pages under construction,
    // so we can't use router.replace
    window.location.replace(destination)
  }, [router])

  return { redirect }
}
