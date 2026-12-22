import { greenHome } from "@/components/guides-and-tips/subjects"
import {
  TopicPage,
  topicMetadata,
  type TopicPageProps,
} from "@/components/guides-and-tips/topic-page"

export const generateMetadata = (props: TopicPageProps) => topicMetadata(greenHome, props)

export default function GreenHomeTopicPage({ params }: TopicPageProps) {
  return <TopicPage subject={greenHome} params={params} />
}
