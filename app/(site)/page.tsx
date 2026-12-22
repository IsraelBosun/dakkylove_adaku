import type { CSSProperties } from "react";
import Image from "next/image";
import { AddToBagButton } from "@/components/bag/AddToBagButton";
import { ArchCover } from "@/components/BookCover";
import { MobileBuyBar } from "@/components/MobileBuyBar";
import { NewsletterForm } from "@/components/NewsletterForm";
import { Ornament } from "@/components/Ornament";
import { InkWords, RisingWords } from "@/components/Words";
import { AMAZON_STORE_URL, blackWidowSeries, featuredBook } from "@/lib/books";
import { DELIVERY_FEES, findSellable, formatNaira, sellableBooks, type SellableBook } from "@/lib/shop";

// Editorial gothic: a literary magazine on warm paper, with arched frames,
// italic display type, an engraved ornament and a few deep wine bands.

const container = "mx-auto w-full max-w-6xl px-5 md:px-10";
const external = { target: "_blank", rel: "noopener noreferrer" } as const;
const h2 = "font-serif text-4xl italic leading-tight text-ink md:text-6xl";

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <Line />
      <Library />
      <Series />
      <About />
      <Newsletter />
      <MobileBuyBar />
    </main>
  );
}

function Hero() {
  const book = findSellable(featuredBook.slug);
  if (!book) return null;
  return (
    <section id="top" className="border-b border-line">
      <div className={`${container} grid items-center gap-10 pb-14 pt-10 md:grid-cols-[1.25fr_1fr] md:gap-16 md:py-20`}>
        <div className="order-2 md:order-1">
          <p className="anim-rise text-gold">Black Widow, Volume One. Out now.</p>
          <h1 className="mt-4 font-serif text-[2.75rem] leading-[1.02] text-ink sm:text-6xl lg:text-[5.25rem]">
            <RisingWords
              delay={120}
              parts={["Five husbands. Five deaths.", { em: "One woman", className: "text-gold" }, "they feared."]}
            />
          </h1>
          <Ornament align="left" motion="now" delay={650} className="mt-7" />
          <p
            className="anim-rise mt-7 max-w-lg text-lg leading-relaxed text-muted first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-[4rem] first-letter:leading-[0.8] first-letter:text-gold"
            style={{ animationDelay: "560ms" }}
          >
            When Detective Richard Bako investigates the murder of Grace Medina&apos;s fifth husband, the
            evidence points not at her, but through her. Dark romance, mystery and supernatural suspense.
          </p>
          <div className="anim-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "680ms" }}>
            <AddToBagButton
              slug={book.slug}
              label={`Order the paperback, ${formatNaira(book.price)}`}
              className="btn-gold w-full sm:w-auto"
            />
            <a href={book.kindleUrl} {...external} className="btn-ghost w-full sm:w-auto">
              Read on Kindle
            </a>
          </div>
          <p className="anim-rise mt-5 text-sm text-muted" style={{ animationDelay: "780ms" }}>
            Delivery {formatNaira(DELIVERY_FEES.lagos)} in Lagos, {formatNaira(DELIVERY_FEES.outside)} elsewhere in
            Nigeria. Pay by card, transfer or USSD through Paystack.
          </p>
        </div>

        <div className="order-1 md:order-2">
          <ArchCover
            cover={book.cover}
            alt={`Cover of ${book.title}`}
            sizes="(min-width: 768px) 400px, 64vw"
            eager
            motion="now"
            delay={150}
            className="mx-auto w-[64%] max-w-[260px] sm:max-w-[300px] md:w-full md:max-w-[400px]"
          />
        </div>
      </div>
    </section>
  );
}

// One line from the story, large, on wine.
function Line() {
  return (
    <section className="band-wine px-5 py-16 text-center md:py-24">
      <p className="ink-line mx-auto max-w-4xl font-serif text-[2.1rem] italic leading-[1.15] sm:text-5xl md:text-6xl">
        <InkWords text="&ldquo;They say every man who loves her dies.&rdquo;" />
      </p>
      <Ornament className="mt-8" delay={900} />
    </section>
  );
}

// Delay for a .reveal element, so parts of a section arrive one after another.
const rd = (ms: number) => ({ "--rd": `${ms}ms` }) as CSSProperties;

function BookEntry({ book, index }: { book: SellableBook; index: number }) {
  const base = index * 220;
  return (
    <article className="flex flex-col items-center text-center">
      <ArchCover
        cover={book.cover}
        alt={`Cover of ${book.title}`}
        sizes="(min-width: 768px) 300px, 66vw"
        delay={base}
        className="w-[66%] max-w-[300px]"
      />
      <div className="reveal flex w-full flex-col items-center" style={rd(base + 350)}>
        <p className="mt-8 text-sm text-gold">{book.eyebrow}</p>
        <h3 className="mt-1 font-serif text-3xl leading-tight text-ink md:text-4xl">{book.shortTitle}</h3>
        <p className="mt-4 max-w-sm leading-relaxed text-muted">{book.blurb}</p>
      </div>
      <div className="reveal flex w-full flex-col items-center" style={rd(base + 500)}>
        <dl className="mt-6 grid w-full max-w-sm grid-cols-3 border-y border-line py-3 text-sm">
          <div>
            <dt className="text-muted">Format</dt>
            <dd className="mt-0.5 text-ink">Paperback</dd>
          </div>
          <div>
            <dt className="text-muted">Pages</dt>
            <dd className="mt-0.5 text-ink">{book.pages ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-muted">Price</dt>
            <dd className="mt-0.5 tabular-nums text-ink">{formatNaira(book.price)}</dd>
          </div>
        </dl>
        <AddToBagButton slug={book.slug} className="btn-gold mt-6 w-full max-w-sm" />
        <a href={book.kindleUrl} {...external} className="link-draw mt-4 text-muted hover:text-ink">
          Kindle edition
        </a>
      </div>
    </article>
  );
}

function Library() {
  return (
    <section id="books" className="scroll-mt-20 py-16 md:py-24">
      <div className={container}>
        <div className="text-center">
          <h2 className={`reveal ${h2}`}>The books</h2>
          <Ornament className="mt-5" delay={200} />
          <p className="reveal mx-auto mt-5 max-w-lg text-lg text-muted" style={rd(300)}>
            Order the paperbacks here and they are delivered to your door, anywhere in Nigeria.
          </p>
        </div>
        <div className="mx-auto mt-14 grid max-w-5xl gap-16 md:grid-cols-2 md:gap-20">
          {sellableBooks.map((book, i) => (
            <BookEntry key={book.slug} book={book} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Series() {
  const numerals = ["I", "II", "III", "IV"];
  return (
    <section id="series" className="scroll-mt-20 border-y border-line bg-surface py-16 md:py-24">
      <div className={`${container} grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16`}>
        <div>
          <h2 className={`reveal ${h2}`}>The Black Widow series</h2>
          <p className="reveal mt-6 max-w-md text-lg leading-relaxed text-muted" style={rd(180)}>
            A world of secrets, consequences and the pursuit of power, where a single revelation can
            change everything. Start with the curse. Stay for the reckoning.
          </p>
        </div>
        <ol className="rule-draw self-end border-t border-ink">
          {blackWidowSeries.map((book, i) => {
            const available = book.status === "available";
            return (
              <li
                key={book.slug}
                className="flex items-baseline justify-between gap-4 py-5"
                style={{ "--i": i } as CSSProperties}
              >
                <span className="flex items-baseline gap-3">
                  <span className="w-8 font-serif text-xl text-muted">{numerals[i]}.</span>
                  {available ? (
                    <a href="#books" className="link-draw font-serif text-2xl text-ink md:text-3xl">
                      {book.shortTitle}
                    </a>
                  ) : (
                    <span className="font-serif text-2xl italic text-ink md:text-3xl">{book.shortTitle}</span>
                  )}
                </span>
                <span className={`shrink-0 text-sm ${available ? "text-gold" : "text-muted"}`}>
                  {available ? "Out now" : "Coming soon"}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="scroll-mt-20 py-16 md:py-24">
      <div className={`${container} grid items-center gap-12 md:grid-cols-[340px_1fr] md:gap-20`}>
        <figure className="mx-auto w-[72%] max-w-[340px] md:w-full">
          <div className="arch arch-frame unveil-view border border-gold/50 p-2.5 sm:p-3.5">
            <div className="arch overflow-hidden">
              <Image
                src="/images/dakkylove.jpg"
                width={450}
                height={450}
                alt="Portrait of the author Dakkylove"
                sizes="(min-width: 768px) 340px, 72vw"
                className="block aspect-[3/4] w-full object-cover"
              />
            </div>
          </div>
          <figcaption className="reveal mt-3 text-center text-sm text-muted" style={rd(600)}>
            Dakkylove
          </figcaption>
        </figure>
        <div>
          <h2 className={`reveal ${h2}`} style={rd(150)}>
            About the author
          </h2>
          <p className="reveal mt-6 max-w-2xl text-lg leading-relaxed text-muted" style={rd(300)}>
            Dakkylove writes stories filled with suspense, passion, mystery and unexpected twists. Her
            work explores love, loyalty, betrayal, power and the resilience of the human spirit, pulling
            readers into journeys of emotion, danger and transformation.
          </p>
          <blockquote
            className="reveal mt-8 max-w-2xl border-t border-line pt-8 font-serif text-2xl italic leading-snug text-ink md:text-[2.1rem]"
            style={rd(450)}
          >
            &ldquo;Every story holds a secret, every heart has a battle, and every ending may be the
            beginning of something unexpected.&rdquo;
          </blockquote>
          <a
            href={AMAZON_STORE_URL}
            {...external}
            className="reveal link-draw mt-8 inline-block text-gold"
            style={rd(600)}
          >
            Follow Dakkylove on Amazon
          </a>
        </div>
      </div>
    </section>
  );
}

function Newsletter() {
  return (
    <section id="newsletter" className="band-wine scroll-mt-20 border-b border-line py-16 md:py-24">
      <div className={container}>
        <div className="mx-auto max-w-2xl text-center">
          <Ornament />
          <h2 className="reveal mt-6 font-serif text-4xl italic leading-tight md:text-6xl" style={rd(200)}>
            Hear about new books first
          </h2>
          <p className="reveal mt-4 text-lg text-muted" style={rd(350)}>
            The Queen&apos;s Reckoning is on the way. Leave your email for cover reveals, early chapters and
            the release date.
          </p>
          <div className="reveal" style={rd(500)}>
            <NewsletterForm />
          </div>
        </div>
      </div>
    </section>
  );
}
