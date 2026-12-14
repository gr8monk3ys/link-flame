// The narrated walk-through, right under the hero: a screen recording of the
// real store, with captions as a track and a poster so nothing loads until
// play. The frame is a plate: square corners and a hairline, like every other
// piece of the work on the page (DESIGN.md → The Square Plate Rule).
export default function DemoVideoSection() {
  return (
    <section aria-labelledby="demo-heading" className="border-t border-border py-14 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <h2 id="demo-heading" className="mb-6 text-section-title">
          See the whole store in 76 seconds
        </h2>
        <p className="mb-8 max-w-2xl text-lg text-muted-foreground">
          The catalog filters, a guide, the quiz, the checked swap pages, gifting, rewards and
          the admin, each used for real.
        </p>
        <video
          className="plate aspect-[16/10] w-full"
          controls
          playsInline
          preload="none"
          poster="/videos/link-flame-demo-poster.jpg"
          aria-label="Link Flame demo video"
        >
          <source src="/videos/link-flame-demo.mp4" type="video/mp4" />
          <track
            kind="captions"
            src="/videos/link-flame-demo.vtt"
            srcLang="en"
            label="English"
            default
          />
        </video>
      </div>
    </section>
  );
}
