// The narrated walk-through, right under the hero. The captions are burned
// into the video. The frame is a plate: square corners and a hairline, like
// every other piece of the work on the page (DESIGN.md → The Square Plate Rule).
export default function DemoVideoSection() {
  return (
    <section aria-labelledby="demo-heading" className="border-t border-border py-14 sm:py-20">
      <div className="mx-auto max-w-4xl">
        <h2 id="demo-heading" className="mb-6 text-section-title">
          See it in 36 seconds
        </h2>
        <p className="mb-8 max-w-2xl text-lg text-muted-foreground">
          The quiz, the guides and the checked swap pages, in a short walk-through.
        </p>
        <video
          className="plate aspect-video w-full"
          src="/videos/link-flame-demo.mp4"
          controls
          playsInline
          preload="metadata"
          aria-label="Link Flame demo video"
        />
      </div>
    </section>
  );
}
