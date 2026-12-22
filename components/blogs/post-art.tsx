import { SmallLabel } from "@/components/matchbox/Matchbox"
import type { Label } from "@/components/matchbox/labels"
import { Photo } from "@/components/blogs/photo"
import { hasPhoto } from "@/components/blogs/post-label"
import { cn } from "@/lib/utils"

interface PostArtProps {
  src?: string | null
  label: Label
  sizes: string
  priority?: boolean
  /** Set the width here; the height follows. */
  className?: string
}

/**
 * A post's photo on top of its printed label. The label is what you see when
 * there is no photo, while it loads, and if it never does. Decorative, because
 * the title is always beside it.
 */
export function PostArt({ src, label, sizes, priority, className }: PostArtProps) {
  return (
    <span className={cn("relative block overflow-hidden rounded-md", className)}>
      <SmallLabel {...label} className="w-full" />
      {hasPhoto(src) ? <Photo src={src} sizes={sizes} priority={priority} /> : null}
    </span>
  )
}
