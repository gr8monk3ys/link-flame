import { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  alternates: { canonical: "/write-for-us" },
  title: "Write for Us",
  description:
    "Pitch sustainable living guides, product explainers, and eco-friendly how-tos for the Link Flame blog.",
};

export default function WriteForUsPage() {
  return (
    <div className="container max-w-4xl py-10">
      <div className="mb-10">
        <h1 className="font-serif text-3xl font-semibold md:text-4xl">Write for Link Flame</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          We publish practical, evidence-based content that helps people make greener choices without
          the guilt. If you can write clearly and cite your sources, we want to hear from you.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle as="h2">What we publish</CardTitle>
            <CardDescription>Topics that perform well with our readers.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <ol className="list-decimal space-y-2 pl-5">
              <li>Zero-waste swaps that save money</li>
              <li>Clean beauty ingredient explainers</li>
              <li>Sustainable travel checklists</li>
              <li>Home energy efficiency guides</li>
            </ol>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle as="h2">Submission guidelines</CardTitle>
            <CardDescription>Keep it tight and useful.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <ol className="list-decimal space-y-2 pl-5">
              <li>Include a clear outline + 3 to 5 takeaways.</li>
              <li>Back claims with reputable sources.</li>
              <li>Avoid affiliate-first content.</li>
              <li>Original work only.</li>
            </ol>
          </CardContent>
        </Card>
      </div>

      <div className="mt-10 rounded-xl border bg-card p-6">
        <h2 className="text-lg font-semibold">Pitch us</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Send your pitch to our team with a proposed title, outline, and links to 1 to 2 writing samples.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/contact">Contact</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/blogs">Read the blog</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

