import { TagCloud } from "@/components/blogs/tag-cloud"

// The newsletter form that used to sit in a sidebar here is in the footer of
// every page, and the shop's guides are placed by each page, next to a subject
// they fit.
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <TagCloud />
    </>
  )
}
