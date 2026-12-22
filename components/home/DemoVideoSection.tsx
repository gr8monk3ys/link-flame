// The narrated walk-through, with captions as a track and a poster so nothing
// loads until play.
export default function DemoVideoSection() {
  return (
    <section aria-labelledby="demo-heading" className="grid gap-8 py-16 lg:grid-cols-[1fr_2fr] lg:gap-14 lg:py-24">
      <div>
        <h2 id="demo-heading">
          See the whole store in 76 seconds
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          The catalog filters, a guide, the quiz, the checked swap pages, gifting, rewards and
          the admin, each used for real.
        </p>
      </div>
      <video
        className="aspect-[16/10] w-full rounded-md border-2 border-foreground"
        controls
        playsInline
        preload="none"
        poster="/videos/link-flame-demo-poster.jpg"
        aria-label="Link Flame demo video"
      >
        <source src="/videos/link-flame-demo.mp4" type="video/mp4" />
        <track kind="captions" src="/videos/link-flame-demo.vtt" srcLang="en" label="English" default />
      </video>
    </section>
  );
}
