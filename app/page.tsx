import { sortPosts, allCoreContent } from 'pliny/utils/contentlayer'
import { allBlogs } from 'contentlayer/generated'
import Main from './Main'
import { findNextUpcomingTalk, loadSpeakingTalks } from '@/lib/talks'

export default async function Page() {
  const sortedPosts = sortPosts(allBlogs)
  const posts = allCoreContent(sortedPosts)
  const nextTalk = findNextUpcomingTalk(loadSpeakingTalks())
  const upcomingTalk = nextTalk
    ? {
        ...nextTalk.talk,
        events: [nextTalk.event],
      }
    : null

  return <Main posts={posts} upcomingTalk={upcomingTalk} />
}
