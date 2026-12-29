import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export function localImageRefs(source: string): string[] {
  const refs =
    source.match(
      /\/(?:content|static)\/images\/[A-Za-z0-9_./@%+-]+\.(?:png|jpe?g|gif|svg|webp|avif)/gi
    ) || []
  return refs
}

export function missingImageRefs(
  files: { file: string; source: string }[],
  exists: (sitePath: string) => boolean
): string[] {
  const missing: string[] = []
  for (const { file, source } of files) {
    for (const ref of localImageRefs(source)) {
      if (!exists(ref)) missing.push(`${file} -> ${ref}`)
    }
  }
  return missing
}

function sourceFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) sourceFiles(full, acc)
    else if (/\.(mdx?|tsx?|jsx?|json)$/.test(entry.name)) acc.push(full)
  }
  return acc
}

test('a missing blog hero path is reported', () => {
  const missing = missingImageRefs(
    [
      {
        file: 'data/blog/angular-to-seq.mdx',
        source: 'images:\n  - /content/images/2018/04/angular_seq.jpg\n',
      },
    ],
    () => false
  )
  assert.deepEqual(missing, [
    'data/blog/angular-to-seq.mdx -> /content/images/2018/04/angular_seq.jpg',
  ])
})

test('content image paths exist under public/', () => {
  const files = ['data', 'app', 'components', 'layouts'].flatMap((dir) =>
    sourceFiles(path.join(root, dir))
  )
  const missing = missingImageRefs(
    files.map((file) => ({
      file: path.relative(root, file),
      source: readFileSync(file, 'utf8'),
    })),
    (ref) => existsSync(path.join(root, 'public', ref.replace(/^\/+/, '')))
  )
  assert.deepEqual(
    missing,
    [],
    [
      'An image path does not exist under public/.',
      ...missing,
      'Commit the file or fix the reference.',
    ].join('\n')
  )
})
