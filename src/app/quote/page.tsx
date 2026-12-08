import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "A quote from Sam Altman" };

export default function QuotePage() {
  return (
    <main className="flex min-h-[calc(100svh-6rem)] items-center px-6 py-32 md:px-16">
      <figure className="mx-auto max-w-5xl">
        <blockquote className="text-balance text-4xl leading-tight tracking-tight sm:text-5xl md:text-7xl md:leading-[1.1]">
          “Inspiration is perishable and life goes by fast.”
        </blockquote>
        <figcaption className="mt-8 font-sans text-lg text-muted-foreground">
          Sam Altman, in{" "}
          <a
            href="https://blog.samaltman.com/what-i-wish-someone-had-told-me"
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline underline-offset-4"
          >
            What I Wish Someone Had Told Me
          </a>
        </figcaption>
        <Link href="/" className="mt-12 inline-block font-sans underline-offset-4 hover:underline">
          Back to the portfolio
        </Link>
      </figure>
    </main>
  );
}
