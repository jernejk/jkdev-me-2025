import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

type TalkEvent = Record<string, unknown>
type Talk = Record<string, unknown> & { id?: string; events?: TalkEvent[] }
type SpeakingFile = { talks: Talk[] }

function withoutStatus(data: SpeakingFile): SpeakingFile {
  return {
    talks: data.talks.map((talk) => ({
      ...talk,
      events: (talk.events || []).map((event) => {
        const { status: _status, ...rest } = event
        return rest
      }),
    })),
  }
}

export function speakingDrift(committed: SpeakingFile, generated: SpeakingFile): string[] {
  const left = withoutStatus(committed)
  const right = withoutStatus(generated)
  if (JSON.stringify(left) === JSON.stringify(right)) return []

  const drift: string[] = []
  const count = Math.max(left.talks.length, right.talks.length)
  if (left.talks.length !== right.talks.length) {
    drift.push(`talk count ${left.talks.length} vs ${right.talks.length}`)
  }

  for (let i = 0; i < count; i++) {
    const talk = left.talks[i]
    const other = right.talks[i]
    const label = talk?.id || other?.id || `talks[${i}]`
    if (!talk || !other) {
      drift.push(`${label} missing`)
      continue
    }
    const keys = new Set([...Object.keys(talk), ...Object.keys(other)])
    for (const key of keys) {
      if (key === 'events') continue
      if (JSON.stringify(talk[key]) !== JSON.stringify(other[key])) drift.push(`${label}.${key}`)
    }
    if (JSON.stringify(talk.events) !== JSON.stringify(other.events)) drift.push(`${label}.events`)
  }

  return drift
}

test('a slidesUrl that exists only in speakingData.json is reported', () => {
  const id = 'manual-global-ai-nights-dotnet-bootcamp-brisbane-2026'
  const committed = {
    talks: [
      {
        id,
        slidesUrl: 'https://agent-harnesses-dotnet-20261125.surge.sh',
        githubUrl: 'https://github.com/jernejk/agent-harnesses-dotnet',
        events: [{ eventName: 'Global AI Nights', date: '2026-11-25', status: 'past' }],
      },
    ],
  }
  const generated = {
    talks: [
      {
        id,
        slidesUrl: null,
        githubUrl: null,
        events: [{ eventName: 'Global AI Nights', date: '2026-11-25', status: 'upcoming' }],
      },
    ],
  }
  const drift = speakingDrift(committed, generated)
  assert.deepEqual(drift, [`${id}.slidesUrl`, `${id}.githubUrl`])
})

test('data/speakingData.json matches the merge of data/talks', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'speaking-'))
  const out = path.join(dir, 'speakingData.json')
  const result = spawnSync(process.execPath, ['scripts/merge-speaking-data-v2.mjs'], {
    cwd: root,
    env: { ...process.env, SPEAKING_OUTPUT: out },
    encoding: 'utf8',
  })
  assert.equal(result.status, 0, result.stderr || result.stdout)
  const generated = JSON.parse(readFileSync(out, 'utf8')) as SpeakingFile
  const committed = JSON.parse(
    readFileSync(path.join(root, 'data/speakingData.json'), 'utf8')
  ) as SpeakingFile
  const drift = speakingDrift(committed, generated)
  assert.deepEqual(
    drift,
    [],
    [
      'data/speakingData.json does not match `yarn speaking:merge`.',
      ...drift,
      'Edit data/talks and run `yarn speaking:merge`.',
      'The speaking-data workflow overwrites hand-edits to data/speakingData.json.',
    ].join('\n')
  )
})
