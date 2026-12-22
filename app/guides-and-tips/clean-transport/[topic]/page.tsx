import { cleanTransport } from "@/components/guides-and-tips/subjects"
import {
  TopicPage,
  topicMetadata,
  type TopicPageProps,
} from "@/components/guides-and-tips/topic-page"

export const generateMetadata = (props: TopicPageProps) => topicMetadata(cleanTransport, props)

export default function CleanTransportTopicPage({ params }: TopicPageProps) {
  return <TopicPage subject={cleanTransport} params={params} />
}
