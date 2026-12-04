type LoginQuery = Record<string, string | string[] | undefined>

/** Resolves the login destination (登入目的地) on the current site. */
export function getLoginDestination(
  query: LoginQuery,
  origin: string,
  basePath = ''
): string {
  const candidates = Array.isArray(query.destination)
    ? query.destination
    : [query.destination]
  const destination = candidates.find((value) => value?.trim())?.trim()
  const fallback = new URL('/', origin)
  let target = fallback

  if (destination) {
    try {
      const candidate = new URL(destination, origin)
      if (candidate.origin === fallback.origin) target = candidate
    } catch {
      // Invalid destinations use the same homepage fallback as missing values.
    }
  }

  if (
    basePath &&
    target.pathname !== basePath &&
    !target.pathname.startsWith(`${basePath}/`)
  ) {
    target.pathname =
      target.pathname === '/' ? basePath : `${basePath}${target.pathname}`
  }

  for (const [key, value] of Object.entries(query)) {
    if (key !== 'destination' && value !== undefined) {
      target.searchParams.set(key, String(value))
    }
  }

  return target.href
}
