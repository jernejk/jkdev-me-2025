import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { talkFaviconUrl } from '../../lib/talk-icons'

const genericUrls = [
  'https://sessionize.com/jernej-kavka',
  'https://www.youtube.com/watch?v=abc',
  'https://youtu.be/abc',
  'https://github.com/jernejk/jkdev-me-2025',
  'https://www.eventbrite.com/e/123',
  'https://meetu.ps/abc',
]

test('generic platform urls are not used as talk favicons', () => {
  for (const url of genericUrls) {
    assert.equal(talkFaviconUrl(url, null), null, url)
    assert.equal(talkFaviconUrl(null, url), null, url)
  }
})

test('a specific event site is used when the conference url is generic', () => {
  assert.equal(
    talkFaviconUrl('https://sessionize.com/x', 'https://www.dddbrisbane.com'),
    'https://www.google.com/s2/favicons?domain=www.dddbrisbane.com&sz=64'
  )
})

test('talk cards import the shared favicon helper', () => {
  const files = [
    'components/speaking/UpcomingTalkCard.tsx',
    'components/speaking/SingleTalkCard.tsx',
    'components/speaking/GroupedTalkCard.tsx',
  ]
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    assert.match(text, /@\/lib\/talk-icons/, `${file} should import @/lib/talk-icons`)
    assert.doesNotMatch(
      text,
      /sessionize\\.com/,
      `${file} has a private skip list. Use talkFaviconUrl from @/lib/talk-icons.`
    )
  }
})
