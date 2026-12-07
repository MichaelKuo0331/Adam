type AuthenticationRedirectQuery = Record<string, string | string[] | undefined>

function mergeAuthenticationQuery(
  params: URLSearchParams,
  query: AuthenticationRedirectQuery
) {
  for (const [key, value] of Object.entries(query)) {
    if (key === 'destination' || value === undefined) continue
    params.delete(key)
    for (const item of Array.isArray(value) ? value : [value]) {
      params.append(key, item)
    }
  }
}

function getAuthenticationDestination(
  query: AuthenticationRedirectQuery,
  origin: string,
  basePath = ''
) {
  const candidates = Array.isArray(query.destination)
    ? query.destination
    : [query.destination]
  const destination = candidates.find((value) => value?.trim())?.trim()
  let target = new URL('/', origin)
  if (destination) {
    try {
      const candidate = new URL(destination, origin)
      if (
        candidate.protocol === target.protocol &&
        candidate.origin === target.origin &&
        !candidate.username &&
        !candidate.password
      ) {
        target = candidate
      }
    } catch {
      // Keep the homepage when the destination cannot be parsed.
    }
  }

  if (
    basePath &&
    target.pathname !== basePath &&
    !target.pathname.startsWith(`${basePath}/`)
  ) {
    target.pathname =
      target.pathname === '/' ? basePath : basePath + target.pathname
  }

  mergeAuthenticationQuery(target.searchParams, query)
  return target.href
}

export { getAuthenticationDestination, mergeAuthenticationQuery }
export type { AuthenticationRedirectQuery }
