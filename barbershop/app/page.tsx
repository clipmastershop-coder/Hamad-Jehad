import Booking from "@/components/Booking";
import Gallery from "@/components/Gallery";
import Header from "@/components/Header";
import Motion from "@/components/Motion";
import Photo, { type PhotoName } from "@/components/Photo";
import Razor from "@/components/Razor";
import Wordmark from "@/components/Wordmark";
import { SAMPLE, groups, hours, price, site, type Service } from "@/config/site";
import { clock } from "@/lib/slots";

const steps: { photo: PhotoName; alt: string; title: string; text: string; pos?: string }[] = [
  { photo: "visit-talk", alt: "A barber lifting a customer's hair to look at its length and fall", title: "We talk first", text: "How do you wear it on a normal morning? How long until your next cut? The answers decide the shape." },
  { photo: "visit-cut", alt: "A barber cutting the back of a customer's hair with scissors over a comb", title: "Scissors, then clippers", text: "The shape is cut by hand. Clippers clean up the edges once it is right." },
  { photo: "visit-shave", alt: "Warm lather being brushed onto a customer's neck below the beard", title: "Hot towel, warm lather", text: "For beards and shaves the chair goes back, the towel goes on, and the skin has time to soften." },
  { photo: "visit-mirror", alt: "A finished haircut and beard, with the last hairs being trimmed by scissors", title: "You see the back", text: "A second mirror comes out before the cape comes off. If something is not right, we fix it there and then.", pos: "50% 30%" },
];

function Row({ s }: { s: Service }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1 py-4 sm:grid-cols-[minmax(0,1fr)_4.5rem_5rem_auto]">
      <div>
        <h4 className="text-[1.25rem] font-semibold leading-snug">{s.name}</h4>
        <p className="text-ash">{s.note}</p>
      </div>
      <p className="order-3 text-ash sm:order-none sm:text-right">{s.minutes} min</p>
      <p className="text-right text-[1.25rem] tabular-nums">{price(s.price)}</p>
      <a href="#book" data-book={s.id} className="btn btn-line btn-small order-4 sm:order-none" aria-label={`Book ${s.name}`}>Book</a>
    </li>
  );
}

function hoursList() {
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const out: { from: string; to: string; value: string }[] = [];
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const h = hours[d];
    const value = h ? `${clock(h[0])}–${clock(h[1])}` : "Closed";
    const last = out[out.length - 1];
    if (last?.value === value) last.to = names[d];
    else out.push({ from: names[d], to: names[d], value });
  }
  return out.map((o) => ({ days: o.from === o.to ? o.from : `${o.from} to ${o.to}`, value: o.value }));
}

const TBC = <span className="text-ash">To be confirmed</span>;

export default function Page() {
  const [cuts, beard, styling, packs] = groups;
  return (
    <>
      <Header />
      <main id="main">
        {/* Hero */}
        <section id="top" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden">
          <div className="hero-frame absolute inset-x-0 top-0 h-[74%] lg:h-full">
            <Photo name="hero-shave" eager alt="A customer leaning back in warm light while a barber shaves him with a straight razor" sizes="(min-width:1024px) 76vw, 170vw" className="hero-photo h-full w-full object-cover" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-soot from-35% to-transparent lg:h-2/5 lg:from-0%" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-soot/90 to-transparent" />
          <div className="hero-words wrap relative pb-10 pt-28 lg:pb-16">
            <h1 className="hero-rise max-w-[9.5ch] text-poster">A haircut that grows out well</h1>
            <div className="hero-rise mt-7 flex flex-col gap-7 lg:mt-10 lg:flex-row lg:items-end lg:justify-between" style={{ animationDelay: "120ms" }}>
              <p className="max-w-[40ch] text-lead text-bone/90">Mässing is a men&rsquo;s barbershop for haircuts, beards and straight-razor shaves.</p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a href="#book" className="btn btn-brass">Book an appointment</a>
                <a href="#services" className="btn btn-line bg-soot/50">Explore services</a>
              </div>
            </div>
          </div>
        </section>

        {/* Signature experience */}
        <section id="visit" className="wrap pb-24 pt-24 lg:pb-32 lg:pt-44">
          <div className="grid gap-8 lg:grid-cols-12">
            <h2 className="text-title lg:col-span-7">Mässing means brass. It looks better the more it is used.</h2>
            <p className="max-w-[44ch] text-lead text-ash lg:col-span-4 lg:col-start-9 lg:self-end">We cut hair with the same idea. This is what happens from the moment you sit down.</p>
          </div>

          <div className="mt-14 lg:mt-24 lg:grid lg:grid-cols-12 lg:gap-8">
            <div className="hidden lg:col-span-7 lg:block">
              <div className="sticky top-[12vh] h-[76vh] overflow-hidden rounded-[4px]">
                {steps.map((s) => (
                  <div key={s.photo} data-frame className="absolute inset-0">
                    <Photo name={s.photo} alt={s.alt} sizes="58vw" pos={s.pos} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
            <ol className="grid gap-14 lg:col-span-4 lg:col-start-9 lg:gap-0">
              {steps.map((s) => (
                <li key={s.title} data-step className="lg:flex lg:min-h-[76vh] lg:flex-col lg:justify-center">
                  <div data-uncover className="mb-6 aspect-[5/4] overflow-hidden rounded-[4px] lg:hidden">
                    <Photo name={s.photo} alt={s.alt} sizes="100vw" pos={s.pos} className="h-full w-full object-cover" />
                  </div>
                  <h3 className="text-head lg:text-[clamp(2rem,3.2vw,3.2rem)]">{s.title}</h3>
                  <p className="mt-3 max-w-[40ch] text-lead text-bone/85">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="bg-char py-24 lg:py-36">
          <div className="wrap">
            <h2 className="text-title">Services and prices</h2>
            <div className="mt-12 grid gap-x-20 gap-y-14 lg:mt-20 xl:grid-cols-2">
              <div>
                <h3 className="mb-3 text-head text-brass-light">{cuts.name}</h3>
                <ul className="divide-y divide-smoke">{cuts.services.map((s) => <Row key={s.id} s={s} />)}</ul>
                <div data-uncover className="mt-6 hidden aspect-[16/10] overflow-hidden rounded-[4px] xl:block">
                  <Photo name="gallery-line" alt="Close view of a clean fade above the ear, running into a full beard" pos="50% 88%" sizes="44vw" className="h-full w-full object-cover" />
                </div>
              </div>
              <div className="grid content-start gap-14">
                {[beard, styling].map((g) => (
                  <div key={g.id}>
                    <h3 className="mb-3 text-head text-brass-light">{g.name}</h3>
                    <ul className="divide-y divide-smoke">{g.services.map((s) => <Row key={s.id} s={s} />)}</ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="brass-panel mt-16 rounded-[4px] p-6 sm:p-10 lg:mt-24 lg:p-14">
              <h3 className="text-title">{packs.name}</h3>
              <ul className="mt-8 grid gap-10 lg:mt-12 lg:grid-cols-2 lg:gap-16">
                {packs.services.map((s) => (
                  <li key={s.id} className="flex flex-col">
                    <div className="flex items-baseline justify-between gap-4">
                      <h4 className="font-display text-head">{s.name}</h4>
                      <p className="font-display text-head tabular-nums">{price(s.price)}</p>
                    </div>
                    <p className="mt-2 max-w-[44ch] text-lead font-medium">{s.note}.</p>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                      <p className="font-medium">{s.minutes} min. {price(s.saves!)} less than booked apart.</p>
                      <a href="#book" data-book={s.id} aria-label={`Book ${s.name}`} className="inline-flex min-h-[48px] items-center rounded-[3px] bg-soot px-6 font-semibold text-bone transition-transform active:scale-[0.98]">Book</a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* The craft */}
        <section id="craft">
          <Razor />
          <div className="wrap grid items-end gap-10 pb-24 pt-20 lg:grid-cols-12 lg:gap-8 lg:pb-40 lg:pt-32">
            <div data-uncover className="aspect-[4/5] overflow-hidden rounded-[4px] lg:col-span-6">
              <Photo name="craft-shears" alt="Scissors held flat against a beard while the customer lies back under a striped cape" sizes="(min-width:1024px) 50vw, 100vw" className="h-full w-full object-cover" />
            </div>
            <div className="relative lg:col-span-6 lg:-ml-[12vw] lg:pb-10">
              <h2 className="font-display text-[clamp(4.6rem,15vw,15rem)] leading-[0.85] text-brass-light">1.25&#8239;cm</h2>
              <div className="lg:ml-[12vw] lg:pl-4">
                <p className="mt-6 max-w-[22ch] font-display text-head">That is about how far hair grows in a month.</p>
                <p className="mt-4 max-w-[42ch] text-lead text-ash">So we cut for week four as well as for today. Weight goes where it will still sit right, and the neckline is left soft enough to fade out by itself.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Premium experience */}
        <section id="room" className="overflow-x-clip">
          <div data-open className="relative h-[78svh] min-h-[480px] lg:h-[100svh]">
            <Photo name="room-wide" alt="Three black barber chairs under low lamps, in front of a brick wall with tall mirrors" sizes="(min-width:1024px) 100vw, 170vw" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-soot via-soot/30 to-transparent" />
            <div className="wrap absolute inset-x-0 bottom-0 pb-28 lg:pb-16">
              <h2 className="max-w-[12ch] text-title">Low lamps, warm brick, a chair that lies flat</h2>
            </div>
          </div>
          <div className="wrap grid gap-x-8 gap-y-14 pb-24 pt-10 sm:grid-cols-2 lg:grid-cols-12 lg:pb-40 lg:pt-20">
            <figure className="sm:col-span-2 lg:col-span-7">
              <div className="aspect-[3/2] overflow-hidden rounded-[4px]" data-uncover>
                <Photo name="room-chair" alt="A buttoned brown leather barber chair with polished metal arms, seen from the footrest" sizes="(min-width:1024px) 58vw, 100vw" className="h-full w-full object-cover" />
              </div>
              <figcaption className="mt-4 max-w-[44ch] text-lead text-ash"><b className="font-semibold text-bone">The chair.</b> Leather, steel arms, and a headrest that takes the weight off your neck.</figcaption>
            </figure>
            <figure data-drift="36" className="lg:col-span-4 lg:col-start-9 lg:mt-40">
              <div className="aspect-[4/5] overflow-hidden rounded-[4px]" data-uncover>
                <Photo name="room-tools" alt="Hair clay, a wooden comb, scissors and a straight razor on a dark wooden table" sizes="(min-width:1024px) 32vw, (min-width:640px) 50vw, 100vw" className="h-full w-full object-cover" />
              </div>
              <figcaption className="mt-4 max-w-[36ch] text-lead text-ash"><b className="font-semibold text-bone">The tools.</b> Clay, comb, shears, razor. Ask what goes in your hair and how much to use.</figcaption>
            </figure>
            <figure className="lg:col-span-4 lg:col-start-2 lg:-mt-32">
              <div className="aspect-[4/5] overflow-hidden rounded-[4px]" data-uncover>
                <Photo name="room-row" alt="A long room with a row of barber chairs along a mirrored counter, lit by hanging lamps" sizes="(min-width:1024px) 32vw, (min-width:640px) 50vw, 100vw" className="h-full w-full object-cover" />
              </div>
              <figcaption className="mt-4 max-w-[36ch] text-lead text-ash"><b className="font-semibold text-bone">The light.</b> Warm where you wait, bright and even at the mirror, so the colour and the lines are true.</figcaption>
            </figure>
          </div>
        </section>

        {/* Gallery */}
        <section id="gallery" className="px-2 pb-24 sm:px-3 lg:pb-36">
          <h2 className="mb-10 px-3 text-title sm:px-5 lg:mb-14 lg:px-11">Cuts, beards and details</h2>
          <Gallery />
        </section>

        {/* Booking */}
        <section id="book" className="wrap pb-24 lg:pb-36">
          <div className="mb-10 grid gap-5 lg:mb-14 lg:grid-cols-12 lg:items-end">
            <h2 className="text-title lg:col-span-7">Book your chair</h2>
            <p className="max-w-[40ch] text-lead text-ash lg:col-span-4 lg:col-start-9">Pick a service and a time, leave your name and number. That is all we need.</p>
          </div>
          <Booking />
        </section>
      </main>

      <footer className="bg-char">
        <div className="wrap pb-28 pt-20 lg:pb-12 lg:pt-28">
          <Wordmark className="block text-[clamp(3.6rem,20.5vw,19.4rem)]" />
          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
            <div>
              <h2 className="mb-3 text-xl text-brass-light">Opening hours</h2>
              <dl className="grid max-w-[19rem] grid-cols-[1fr_auto] gap-x-6 gap-y-1">
                {hoursList().map((h) => (
                  <div key={h.days} className="contents"><dt>{h.days}</dt><dd className="tabular-nums">{h.value}</dd></div>
                ))}
              </dl>
            </div>
            <div>
              <h2 className="mb-3 text-xl text-brass-light">Location</h2>
              {site.address ? (
                <address className="not-italic">
                  {site.address.street}<br />{site.address.postalCode} {site.address.city}<br />
                  <a className="link" href={site.address.mapUrl}>Open the map</a>
                </address>
              ) : <p>{TBC}</p>}
            </div>
            <div>
              <h2 className="mb-3 text-xl text-brass-light">Contact</h2>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                <dt>Phone</dt><dd>{site.phone ? <a className="link" href={`tel:${site.phone.e164}`}>{site.phone.display}</a> : TBC}</dd>
                <dt>Email</dt><dd>{site.email ? <a className="link" href={`mailto:${site.email}`}>{site.email}</a> : TBC}</dd>
                {site.social.map((s) => (
                  <div key={s.label} className="contents"><dt>{s.label}</dt><dd>{s.url ? <a className="link" href={s.url}>Follow</a> : TBC}</dd></div>
                ))}
              </dl>
            </div>
            <nav aria-label="Footer">
              <h2 className="mb-1 text-xl text-brass-light">On this page</h2>
              <ul>
                {[["#services", "Services and prices"], ["#craft", "The craft"], ["#gallery", "Gallery"], ["#book", "Book an appointment"]].map(([h, l]) => (
                  <li key={h}><a href={h} className="inline-flex min-h-[40px] items-center transition-colors hover:text-brass-light">{l}</a></li>
                ))}
              </ul>
            </nav>
          </div>
          <p className="mt-16 max-w-[70ch] text-[0.95rem] text-ash">
            {SAMPLE && "This is a concept site. The name, prices and hours are samples, and the people in the photographs are not customers. "}
            Photographs from Unsplash.
          </p>
        </div>
      </footer>
      <Motion />
    </>
  );
}
