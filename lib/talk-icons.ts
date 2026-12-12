const GENERIC_PLATFORM = /eventbrite|sessionize\.com|youtube\.com|youtu\.be|github\.com|meetu\.ps/i

export function faviconUrlFor(url?: string | null, size = 64): string | null {
  if (!url || GENERIC_PLATFORM.test(url)) return null
  try {
    const domain = new URL(url).hostname
    if (!domain) return null
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=${size}`
  } catch {
    return null
  }
}

export function talkFaviconUrl(
  conferenceUrl?: string | null,
  eventUrl?: string | null,
  size = 64
): string | null {
  return faviconUrlFor(conferenceUrl, size) ?? faviconUrlFor(eventUrl, size)
}
