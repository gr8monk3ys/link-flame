"use client"

import { useState } from "react"
import Image from "next/image"

/** Fills its box, and takes itself away if the file does not load. */
export function Photo({ src, sizes, priority }: { src: string; sizes: string; priority?: boolean }) {
  const [broken, setBroken] = useState(false)
  if (broken) return null
  return (
    <Image
      src={src}
      alt=""
      fill
      priority={priority}
      sizes={sizes}
      onError={() => setBroken(true)}
      className="object-cover"
    />
  )
}
