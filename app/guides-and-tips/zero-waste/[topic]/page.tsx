import { zeroWaste } from "@/components/guides-and-tips/subjects"
import {
  TopicPage,
  topicMetadata,
  type TopicPageProps,
} from "@/components/guides-and-tips/topic-page"

export const generateMetadata = (props: TopicPageProps) => topicMetadata(zeroWaste, props)

export default function ZeroWasteTopicPage({ params }: TopicPageProps) {
  return <TopicPage subject={zeroWaste} params={params} />
}
