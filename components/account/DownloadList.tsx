import Link from "next/link"

import { Button } from "@/components/ui/button"

export interface DownloadItem {
  url: string
  productTitle: string
  filename: string
  downloadsLeft: number
  sizeBytes?: number
}

function formatSize(bytes: number): string {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

/** The files a paid order gives you, one row and one button each. */
export function DownloadList({ downloads }: { downloads: DownloadItem[] }) {
  return (
    <ul className="divide-y divide-border border-y-2 border-foreground">
      {downloads.map((download) => (
        <li
          key={download.url}
          className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8"
        >
          <div className="min-w-0">
            <p className="text-lg font-bold leading-snug">{download.productTitle}</p>
            <p className="mt-0.5! wrap-anywhere text-muted-foreground">
              {download.filename}
              {download.sizeBytes ? `, ${formatSize(download.sizeBytes)}` : ""}
            </p>
            <p className="mt-0! text-muted-foreground">
              {download.downloadsLeft === 1 ? "1 download left" : `${download.downloadsLeft} downloads left`}
            </p>
          </div>
          {download.downloadsLeft > 0 ? (
            <Button asChild size="lg" className="shrink-0 max-sm:w-full">
              <a href={download.url} download aria-label={`Download PDF: ${download.productTitle}, ${download.filename}`}>
                Download PDF
              </a>
            </Button>
          ) : (
            <Button asChild variant="outline" className="shrink-0 max-sm:w-full">
              <Link href="/contact">Ask for a new link</Link>
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}
