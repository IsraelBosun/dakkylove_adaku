import Image from "next/image";
import { AddToBagButton } from "@/components/bag/AddToBagButton";
import { BookCover, ComingSoonCover } from "@/components/BookCover";
import { MobileBuyBar } from "@/components/MobileBuyBar";
import { NewsletterForm } from "@/components/NewsletterForm";
import { AMAZON_STORE_URL, blackWidowSeries, featuredBook } from "@/lib/books";
import { DELIVERY_FEES, findSellable, formatNaira, sellableBooks, type SellableBook } from "@/lib/shop";

const container = "mx-auto w-full max-w-6xl px-5 md:px-10";
const external = { target: "_blank", rel: "noopener noreferrer" } as const;
const h2 = "font-serif text-4xl leading-tight text-ink md:text-5xl";

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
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
      <div className={`${container} grid items-center gap-10 pb-14 pt-8 md:grid-cols-[1.2fr_1fr] md:gap-16 md:py-24`}>
        <div className="order-2 md:order-1">
          <p className="anim-rise text-muted">Black Widow, Volume One. Out now.</p>
          <h1
            className="anim-rise mt-4 font-serif text-[2.6rem] leading-[1.05] text-ink sm:text-6xl lg:text-7xl"
            style={{ animationDelay: "90ms" }}
          >
            Where love meets darkness, and every secret has a price.
          </h1>
          <p className="anim-rise mt-6 max-w-md text-lg leading-relaxed text-muted" style={{ animationDelay: "180ms" }}>
            Five husbands. A deadly legacy. A woman they feared. Dark romance, mystery and
            supernatural suspense from Dakkylove.
          </p>
          <div className="anim-rise mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "270ms" }}>
            <AddToBagButton
              slug={book.slug}
              label={`Order the paperback, ${formatNaira(book.price)}`}
              className="btn-gold w-full sm:w-auto"
            />
            <a href={book.kindleUrl} {...external} className="btn-ghost w-full sm:w-auto">
              Read on Kindle
            </a>
          </div>
          <p className="anim-rise mt-5 text-sm text-muted" style={{ animationDelay: "340ms" }}>
            Delivery {formatNaira(DELIVERY_FEES.lagos)} in Lagos, {formatNaira(DELIVERY_FEES.outside)} elsewhere in
            Nigeria. Pay by card, transfer or USSD through Paystack.
          </p>
        </div>

        <div className="anim-settle order-1 md:order-2">
          <BookCover
            cover={book.cover}
            alt={`Cover of ${book.title}`}
            sizes="(min-width: 768px) 360px, 220px"
            eager
            className="mx-auto max-w-[220px] sm:max-w-[260px] md:max-w-[360px]"
          />
        </div>
      </div>
    </section>
  );
}

function BookRow({ book }: { book: SellableBook }) {
  return (
    <article className="reveal grid gap-6 py-10 sm:grid-cols-[160px_1fr] sm:gap-10 md:grid-cols-[200px_1fr]">
      <BookCover
        cover={book.cover}
        alt={`Cover of ${book.title}`}
        sizes="(min-width: 768px) 200px, 160px"
        className="max-w-[160px] md:max-w-[200px]"
      />
      <div className="flex flex-col">
        <p className="text-sm text-muted">{book.eyebrow}</p>
        <h3 className="mt-1 font-serif text-3xl leading-tight text-ink md:text-4xl">{book.title}</h3>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">{book.blurb}</p>
        <p className="mt-4 text-sm text-muted">
          Paperback{book.pages ? `, ${book.pages} pages` : ""}
          {book.rating ? `. Rated ${book.rating.value.toFixed(1)} on Amazon.` : "."}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <span className="font-serif text-3xl tabular-nums text-ink">{formatNaira(book.price)}</span>
          <AddToBagButton slug={book.slug} className="btn-gold w-full sm:w-auto" />
          <a href={book.kindleUrl} {...external} className="link-draw self-center text-muted hover:text-gold sm:self-auto">
            Kindle edition
          </a>
        </div>
      </div>
    </article>
  );
}

function Library() {
  return (
    <section id="books" className="scroll-mt-16 py-16 md:py-24">
      <div className={container}>
        <h2 className={`reveal ${h2}`}>The books</h2>
        <p className="reveal mt-3 max-w-lg text-lg text-muted">
          Order the paperbacks here and they are delivered to your door, anywhere in Nigeria.
        </p>
        <div className="mt-4 divide-y divide-line border-y border-line">
          {sellableBooks.map((book) => (
            <BookRow key={book.slug} book={book} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Series() {
  return (
    <section id="series" className="scroll-mt-16 border-y border-line bg-surface py-16 md:py-24">
      <div className={`${container} grid items-center gap-12 md:grid-cols-[1fr_1fr]`}>
        <div className="reveal">
          <h2 className={h2}>The Black Widow series</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
            They say every man who loves her dies. A world of secrets, consequences and the pursuit
            of power, where a single revelation can change everything. Start with the curse. Stay
            for the reckoning.
          </p>
        </div>
        <ol className="grid grid-cols-2 gap-5 sm:gap-8">
          {blackWidowSeries.map((book, i) => {
            const available = book.status === "available";
            return (
              <li key={book.slug} className="reveal">
                {available && book.cover ? (
                  <a href="#books" aria-label={`${book.title}, out now`}>
                    <BookCover cover={book.cover} alt={`Cover of ${book.title}`} sizes="(min-width: 768px) 240px, 45vw" />
                  </a>
                ) : (
                  <ComingSoonCover eyebrow={book.eyebrow} title={book.shortTitle} />
                )}
                <p className="mt-4 text-sm text-muted">Volume {i + 1}</p>
                <p className="font-serif text-xl leading-tight text-ink">{book.shortTitle}</p>
                <p className={`mt-1 text-sm ${available ? "text-gold" : "text-blood-bright"}`}>
                  {available ? "Out now" : "Coming soon"}
                </p>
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
    <section id="about" className="scroll-mt-16 py-16 md:py-24">
      <div className={`${container} grid gap-10 md:grid-cols-[320px_1fr] md:gap-16`}>
        <Image
          src="/images/dakkylove.jpg"
          width={450}
          height={450}
          alt="Portrait of the author Dakkylove"
          sizes="(min-width: 768px) 320px, 100vw"
          className="reveal aspect-square w-full max-w-[320px] object-cover"
        />
        <div className="reveal">
          <h2 className={h2}>About Dakkylove</h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            Dakkylove writes stories filled with suspense, passion, mystery and unexpected twists.
            Her work explores love, loyalty, betrayal, power and the resilience of the human
            spirit, pulling readers into journeys of emotion, danger and transformation.
          </p>
          <blockquote className="mt-8 max-w-2xl font-serif text-2xl italic leading-snug text-ink md:text-3xl">
            “Every story holds a secret, every heart has a battle, and every ending may be the
            beginning of something unexpected.”
          </blockquote>
          <a href={AMAZON_STORE_URL} {...external} className="link-draw mt-8 inline-block text-muted hover:text-gold">
            Follow Dakkylove on Amazon
          </a>
        </div>
      </div>
    </section>
  );
}

function Newsletter() {
  return (
    <section id="newsletter" className="scroll-mt-16 border-t border-line py-16 md:py-24">
      <div className={container}>
        <div className="reveal max-w-2xl">
        <h2 className={h2}>Hear about new books first</h2>
        <p className="mt-4 text-lg text-muted">
          The Queen&apos;s Reckoning is on the way. Leave your email and you will hear when it is
          out, along with cover reveals and early chapters.
        </p>
        <NewsletterForm />
        </div>
      </div>
    </section>
  );
}
