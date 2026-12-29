'use client'

import { useEffect, useState } from 'react'

export default function RecapPreviewVideo() {
  const [video, setVideo] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // An unlisted video ID belongs in the private review link, not this public repository.
    const readReviewLink = () => {
      const id = new URLSearchParams(window.location.hash.slice(1)).get('video')
      setVideo(id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null)
      setReady(true)
    }
    readReviewLink()
    window.addEventListener('hashchange', readReviewLink)
    return () => window.removeEventListener('hashchange', readReviewLink)
  }, [])

  if (!ready) return null
  if (!video) return <p>Open your private review link to watch the extended cut here.</p>

  return (
    <figure className="my-6">
      <iframe
        className="aspect-video w-full rounded-lg"
        src={`https://www.youtube-nocookie.com/embed/${video}`}
        title="git diff 2025 2026 | My Year in Review (Extended Cut)"
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
      <figcaption>
        <a href={`https://youtu.be/${video}`} rel="noreferrer">
          Watch the extended cut on YouTube
        </a>
      </figcaption>
    </figure>
  )
}
