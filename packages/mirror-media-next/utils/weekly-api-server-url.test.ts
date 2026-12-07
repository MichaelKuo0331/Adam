import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { describe, it } from 'node:test'

// ENV and IS_PREVIEW_MODE are read once when config/index.mjs loads, so each
// case runs in its own Node process with its own environment.
const MODULE_URL = new URL('./weekly-api-server-url.ts', import.meta.url).href

type Scenario = {
  env: string
  previewMode?: boolean
  browser?: boolean
  runtimeConfig?: string | null
  serverOrigin?: string
}

function baseUrls({
  env,
  previewMode = false,
  browser = true,
  runtimeConfig = null,
  serverOrigin,
}: Scenario): [string, string] {
  const script = `
    if (${browser}) {
      const runtimeConfig = ${JSON.stringify(runtimeConfig)}
      globalThis.window = globalThis
      globalThis.document = {
        getElementById: (id) =>
          id === 'browser-runtime-config' && runtimeConfig !== null
            ? { textContent: runtimeConfig }
            : null,
      }
    }
    const { getWeeklyApiServerBaseUrl } = await import(${JSON.stringify(
      MODULE_URL
    )})
    process.stdout.write(
      JSON.stringify([getWeeklyApiServerBaseUrl(), getWeeklyApiServerBaseUrl()])
    )
  `
  const childEnv: NodeJS.ProcessEnv = {
    NODE_ENV: 'test',
    PATH: process.env.PATH,
    NEXT_PUBLIC_ENV: env,
    NEXT_PUBLIC_IS_PREVIEW_MODE: previewMode ? 'true' : 'false',
  }
  if (serverOrigin) {
    childEnv.WEEKLY_API_SERVER_ORIGIN_SERVER = serverOrigin
  }
  const result = spawnSync(
    process.execPath,
    ['--input-type=module', '--no-warnings', '-e', script],
    { env: childEnv, encoding: 'utf8' }
  )
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout) as [string, string]
}

const RELATIVE_ON = JSON.stringify({ weeklyApiServerRelative: true })
const PROD_ORIGIN =
  'https://adam-weekly-api-server-prod-ufaummkd5q-de.a.run.app'

describe('getWeeklyApiServerBaseUrl', () => {
  for (const env of ['dev', 'staging']) {
    it(`uses relative paths in the ${env} browser without runtime config`, () => {
      assert.deepEqual(baseUrls({ env }), ['', ''])
    })

    it(`uses relative paths in the ${env} browser with runtime config`, () => {
      assert.deepEqual(baseUrls({ env, runtimeConfig: RELATIVE_ON }), ['', ''])
    })

    it(`keeps the absolute origin in the ${env} preview browser`, () => {
      assert.deepEqual(
        baseUrls({
          env,
          previewMode: true,
          runtimeConfig: RELATIVE_ON,
          serverOrigin: 'api.example.test',
        }),
        ['https://api.example.test', 'https://api.example.test']
      )
    })

    it(`uses the server origin on the ${env} server`, () => {
      assert.deepEqual(
        baseUrls({ env, browser: false, serverOrigin: 'api.example.test' }),
        ['https://api.example.test', 'https://api.example.test']
      )
    })

    it(`defaults to the ${env} api server origin on the ${env} server`, () => {
      const origin = `https://adam-weekly-api-server-${env}-ufaummkd5q-de.a.run.app`
      assert.deepEqual(baseUrls({ env, browser: false }), [origin, origin])
    })
  }

  it('uses the absolute origin in the prod browser without runtime config', () => {
    assert.deepEqual(baseUrls({ env: 'prod' }), [PROD_ORIGIN, PROD_ORIGIN])
  })

  it('uses relative paths in the prod browser when runtime config enables it', () => {
    assert.deepEqual(baseUrls({ env: 'prod', runtimeConfig: RELATIVE_ON }), [
      '',
      '',
    ])
  })

  it('keeps the absolute origin in the prod preview browser', () => {
    assert.deepEqual(
      baseUrls({ env: 'prod', previewMode: true, runtimeConfig: RELATIVE_ON }),
      [PROD_ORIGIN, PROD_ORIGIN]
    )
  })

  it('uses the absolute origin on the prod server', () => {
    assert.deepEqual(baseUrls({ env: 'prod', browser: false }), [
      PROD_ORIGIN,
      PROD_ORIGIN,
    ])
  })

  it('uses the absolute origin in the local browser without runtime config', () => {
    assert.deepEqual(
      baseUrls({ env: 'local', serverOrigin: 'localhost:8080' }),
      ['https://localhost:8080', 'https://localhost:8080']
    )
  })
})
