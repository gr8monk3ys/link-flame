import { fashionBeauty } from "@/components/guides-and-tips/subjects"
import {
  TopicPage,
  topicMetadata,
  type TopicPageProps,
} from "@/components/guides-and-tips/topic-page"

export const generateMetadata = (props: TopicPageProps) => topicMetadata(fashionBeauty, props)

export default function FashionBeautyTopicPage({ params }: TopicPageProps) {
  return <TopicPage subject={fashionBeauty} params={params} />
}
