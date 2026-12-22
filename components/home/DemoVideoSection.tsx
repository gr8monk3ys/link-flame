// The narrated walk-through. The captions are burned into the video.
export default function DemoVideoSection() {
  return (
    <section aria-labelledby="demo-heading" className="grid gap-8 py-16 lg:grid-cols-[1fr_2fr] lg:gap-14 lg:py-24">
      <div>
        <h2 id="demo-heading">
          See it in 36 seconds
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          The quiz, the guides and the checked swap pages, in a short walk-through.
        </p>
      </div>
      <video
        className="aspect-video w-full rounded-md border-2 border-foreground"
        src="/videos/link-flame-demo.mp4"
        controls
        playsInline
        preload="metadata"
        aria-label="Link Flame demo video"
      />
    </section>
  );
}
