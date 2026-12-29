import speakingData from '@/data/speakingData.json'

export type TalkEvent = {
  eventName: string
  location?: string
  date?: string
  dateEnd?: string
  url?: string
  online?: boolean
  status?: string
  role?: string
}

export type Talk = {
  id: string
  title: string
  description: string
  type: string
  groupName: string | null
  events: TalkEvent[]
  tags: string[]
  videoUrl: string | null
  slidesUrl: string | null
  githubUrl: string | null
  conferenceUrl: string | null
  imageUrl?: string | null
}

const SITE_TIMEZONE = 'Australia/Brisbane'

export function isUpcomingEvent(event: TalkEvent, now: Date = new Date()) {
  if (!event.date) return false
  if (event.status === 'past') return false

  const todayBrisbane = now.toLocaleDateString('en-CA', { timeZone: SITE_TIMEZONE })
  const endDate = (event.dateEnd ?? event.date).slice(0, 10)
  return endDate >= todayBrisbane
}

export function loadSpeakingTalks(
  now: Date = new Date(),
  talks: Talk[] = speakingData.talks as Talk[]
): Talk[] {
  return talks.map((talk) => ({
    ...talk,
    events: talk.events.map((event) => ({
      ...event,
      status: event.date ? (isUpcomingEvent(event, now) ? 'upcoming' : 'past') : event.status,
    })),
  }))
}

export function findNextUpcomingTalk(talks: Talk[]) {
  const candidates = talks
    .flatMap((talk) =>
      talk.events
        .filter((event) => isUpcomingEvent(event))
        .map((event) => ({
          talk,
          event,
        }))
    )
    .sort((a, b) => new Date(a.event.date || 0).getTime() - new Date(b.event.date || 0).getTime())

  return candidates[0] || null
}
