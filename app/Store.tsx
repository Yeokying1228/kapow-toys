"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { toys, extraCredits, type Toy, type Universe } from "./data";

const money = (n: number) => `$${n.toFixed(2)}`;

type Filter = "all" | "figures" | "under30" | "deals";

function applyFilter(list: Toy[], f: Filter) {
  switch (f) {
    case "under30":
      return list.filter((t) => t.price < 30);
    case "deals":
      return list.filter((t) => t.oldPrice || t.tag === "Sale");
    case "figures":
      return list.filter((t) => /figure/i.test(t.line));
    default:
      return list;
  }
}

function ToyCard({ toy, onAdd }: { toy: Toy; onAdd: (t: Toy) => void }) {
  return (
    <article className="card" style={{ ["--accent" as string]: toy.color }}>
      <div className="card-img">
        {toy.tag && <span className="badge">{toy.tag}</span>}
        <Image
          src={toy.img}
          alt={`${toy.name} figure`}
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 1100px) 45vw, 300px"
        />
      </div>
      <div className="card-body">
        <p className="card-line">{toy.line}</p>
        <h3>{toy.name}</h3>
        <div className="card-foot">
          <p className="price">
            {money(toy.price)}
            {toy.oldPrice && <s>{money(toy.oldPrice)}</s>}
          </p>
          <button className="add" onClick={() => onAdd(toy)} aria-label={`Add ${toy.name} to cart`}>
            + Add
          </button>
        </div>
      </div>
    </article>
  );
}

function Collection({
  universe,
  onAdd,
}: {
  universe: Universe;
  onAdd: (t: Toy) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const list = useMemo(
    () => applyFilter(toys.filter((t) => t.universe === universe), filter),
    [universe, filter]
  );
  const chips: [Filter, string][] = [
    ["all", "All"],
    ["figures", "Figures"],
    ["under30", "Under $30"],
    ["deals", "Deals"],
  ];
  return (
    <>
      <div className="chips" role="tablist">
        {chips.map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={filter === k}
            className={filter === k ? "chip on" : "chip"}
            onClick={() => setFilter(k)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="grid">
        {list.map((t) => (
          <ToyCard key={t.id} toy={t} onAdd={onAdd} />
        ))}
        {list.length === 0 && <p className="empty">Nothing here yet — check back soon!</p>}
      </div>
    </>
  );
}

export default function Store() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);

  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const lines = Object.entries(cart).map(([id, qty]) => ({
    toy: toys.find((t) => t.id === id)!,
    qty,
  }));
  const total = lines.reduce((s, l) => s + l.toy.price * l.qty, 0);

  const add = (t: Toy) => {
    setCart((c) => ({ ...c, [t.id]: (c[t.id] ?? 0) + 1 }));
    setToast(`${t.name} added!`);
    window.setTimeout(() => setToast(null), 1800);
  };
  const change = (id: string, d: number) =>
    setCart((c) => {
      const n = (c[id] ?? 0) + d;
      const next = { ...c };
      if (n <= 0) delete next[id];
      else next[id] = n;
      return next;
    });

  const featured = toys.find((t) => t.id === "iron-man-gold")!;

  return (
    <>
      {/* ── NAV ── */}
      <header className="nav">
        <a href="#top" className="logo">
          KAPOW<span>!</span> <small>TOYS</small>
        </a>
        <nav>
          <a href="#marvel">Marvel</a>
          <a href="#spongebob">SpongeBob</a>
          <a href="#featured">Featured</a>
          <a href="#club">Club</a>
        </nav>
        <button className="cart-btn" onClick={() => setOpen(true)} aria-label="Open cart">
          🛒 <b>{count}</b>
        </button>
      </header>

      {/* ── HERO ── */}
      <section className="hero" id="top">
        <div className="hero-panel hero-marvel">
          <Image src="/toys/hero-marvel.webp" alt="Marvel action figures" fill preload sizes="50vw" />
          <div className="hero-copy">
            <span className="burst">NEW!</span>
            <h1>
              Heroes
              <br />
              Assemble!
            </h1>
            <p>Spider-Man, Iron Man, Hulk, Thor &amp; the whole squad — in your hands.</p>
            <a className="btn btn-yellow" href="#marvel">
              Shop Marvel →
            </a>
          </div>
        </div>
        <div className="hero-panel hero-sponge">
          <Image src="/toys/hero-sponge.webp" alt="Wall of SpongeBob toys" fill preload sizes="50vw" />
          <div className="hero-copy">
            <span className="burst burst-pink">I&apos;M READY!</span>
            <h1>
              Bikini
              <br />
              Bottom!
            </h1>
            <p>SpongeBob, Patrick, Sandy, Plankton &amp; Gary — straight from the pineapple.</p>
            <a className="btn btn-blue" href="#spongebob">
              Dive In →
            </a>
          </div>
        </div>
      </section>

      {/* ── TICKER ── */}
      <div className="ticker" aria-hidden>
        <div className="ticker-track">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i}>
              ★ FREE SHIPPING OVER $50 ★ NEW MARVEL DROPS EVERY FRIDAY ★ KRUSTY KRAB CLASSICS BACK IN
              STOCK ★ COLLECTOR GRADE PACKAGING ★ 30-DAY HAPPY RETURNS&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* ── MARVEL ── */}
      <section className="section marvel" id="marvel">
        <div className="section-head">
          <h2>
            <span className="hl red">Marvel</span> Vault
          </h2>
          <p>Articulated figures, busts &amp; statues for heroes of every size.</p>
        </div>
        <Collection universe="marvel" onAdd={add} />
      </section>

      {/* ── FEATURED ── */}
      <section className="featured" id="featured">
        <div className="featured-img">
          <Image src={featured.img} alt={featured.name} fill sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
        <div className="featured-copy">
          <span className="kicker">Figure of the Week</span>
          <h2>{featured.name}</h2>
          <p>
            Hand-painted gold &amp; crimson armor, glowing eye slits, and a heavyweight base. Only 500
            numbered pieces in the drop — once they&apos;re gone, they&apos;re gone.
          </p>
          <ul>
            <li>⚡ 1:4 scale · 18&quot; tall</li>
            <li>⚡ LED-lit eyes &amp; arc reactor</li>
            <li>⚡ Certificate of authenticity</li>
          </ul>
          <div className="featured-buy">
            <b>{money(featured.price)}</b>
            <button className="btn btn-red" onClick={() => add(featured)}>
              Grab It!
            </button>
          </div>
        </div>
      </section>

      {/* ── SPONGEBOB ── */}
      <section className="section sponge" id="spongebob">
        <div className="bubbles" aria-hidden>
          {Array.from({ length: 14 }).map((_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * 0.9}s` }} />
          ))}
        </div>
        <div className="section-head">
          <h2>
            <span className="hl yellow">SpongeBob</span> Squad
          </h2>
          <p>Who lives in a pineapple under the sea? Your next favorite toy.</p>
        </div>
        <Collection universe="spongebob" onAdd={add} />
      </section>

      {/* ── PERKS ── */}
      <section className="perks">
        {[
          ["🚚", "Free shipping", "On every order over $50"],
          ["📦", "Mint condition", "Collector-safe packaging"],
          ["↩️", "Easy returns", "30 days, no questions"],
          ["⭐", "Kapow Points", "Earn on every figure"],
        ].map(([icon, title, sub]) => (
          <div key={title} className="perk">
            <span>{icon}</span>
            <b>{title}</b>
            <small>{sub}</small>
          </div>
        ))}
      </section>

      {/* ── CLUB ── */}
      <section className="club" id="club">
        <h2>Join the Kapow Club!</h2>
        <p>Early access to drops, restock alerts and members-only deals.</p>
        {joined ? (
          <p className="joined">🎉 You&apos;re in! Watch your inbox for the next drop.</p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setJoined(true);
            }}
          >
            <input type="email" required placeholder="your@email.com" aria-label="Email address" />
            <button className="btn btn-yellow" type="submit">
              Sign Me Up
            </button>
          </form>
        )}
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="logo">
          KAPOW<span>!</span> <small>TOYS</small>
        </div>
        <p className="disclaimer">
          Independent fan-made demo store. Not affiliated with, endorsed or sponsored by Marvel, Disney,
          Nickelodeon or Paramount. All character names are trademarks of their respective owners.
        </p>
        <details>
          <summary>Photo credits</summary>
          <ul>
            {[...toys.map((t) => t.credit), ...extraCredits].map((c) => (
              <li key={c.url}>
                <a href={c.url} target="_blank" rel="noreferrer">
                  “{c.title}”
                </a>{" "}
                by {c.author} —{" "}
                <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">
                  {c.license}
                </a>
                , cropped
              </li>
            ))}
          </ul>
        </details>
      </footer>

      {/* ── CART DRAWER ── */}
      <div className={open ? "scrim show" : "scrim"} onClick={() => setOpen(false)} />
      <aside className={open ? "drawer show" : "drawer"} aria-label="Shopping cart">
        <div className="drawer-head">
          <h2>Your Cart</h2>
          <button onClick={() => setOpen(false)} aria-label="Close cart">
            ✕
          </button>
        </div>
        {lines.length === 0 ? (
          <p className="empty">Your cart is empty. Time to suit up!</p>
        ) : (
          <ul className="lines">
            {lines.map(({ toy, qty }) => (
              <li key={toy.id}>
                <div className="thumb">
                  <Image src={toy.img} alt="" fill sizes="64px" />
                </div>
                <div>
                  <b>{toy.name}</b>
                  <small>{money(toy.price)}</small>
                </div>
                <div className="qty">
                  <button onClick={() => change(toy.id, -1)} aria-label="Decrease">
                    −
                  </button>
                  <span>{qty}</span>
                  <button onClick={() => change(toy.id, 1)} aria-label="Increase">
                    +
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="drawer-foot">
          <div>
            <span>Total</span>
            <b>{money(total)}</b>
          </div>
          <button className="btn btn-red" disabled={!lines.length} onClick={() => alert("Demo store — checkout coming soon!")}>
            Checkout
          </button>
        </div>
      </aside>

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
