// The narrated walk-through of the free guides, with captions.
export default function DemoVideoSection() {
  return (
    <section aria-labelledby="demo-heading" className="grid gap-8 py-16 lg:grid-cols-[1fr_2fr] lg:gap-14 lg:py-24">
      <div>
        <h2 id="demo-heading">
          See it in 68 seconds
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          The free guides, the products other people tested, a checked swap and the quiz.
        </p>
      </div>
      <video
        className="aspect-video w-full rounded-md border-2 border-foreground"
        src="/videos/link-flame-demo.mp4"
        poster="/videos/link-flame-demo-poster.jpg"
        controls
        playsInline
        preload="metadata"
        aria-label="Link Flame demo video"
      >
        <track kind="captions" src="/videos/link-flame-demo.vtt" srcLang="en" label="English" default />
      </video>
    </section>
  );
}
