import Image from "next/image"

import { SmallLabel } from "@/components/matchbox/Matchbox"
import { isGuideImage, productLabel } from "@/components/matchbox/labels"
import { cn } from "@/lib/utils"

interface ProductThumbProps {
  title: string
  image?: string | null
  /** Set the width here; the height follows. */
  className?: string
}

/** A product at list size: its label when it is a guide, its photo when it is not. */
export function ProductThumb({ title, image, className }: ProductThumbProps) {
  if (!image || isGuideImage(image)) {
    return <SmallLabel {...productLabel(title)} className={cn("w-24 shrink-0", className)} />
  }
  return (
    <Image
      src={image}
      alt=""
      width={240}
      height={200}
      sizes="160px"
      className={cn("aspect-[6/5] w-24 shrink-0 rounded-md object-cover", className)}
    />
  )
}
