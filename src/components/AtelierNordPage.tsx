import { useEffect, useRef, useState, type CSSProperties } from "react";
import Lenis from "lenis";
import {
  FABRICS,
  INITIAL_CART,
  JOURNAL,
  LOOK_CENTER,
  LOOKS,
  PRODUCTS,
  QUOTES,
  SW,
  type CartItem,
  type CategoryFilter,
} from "../data/catalog";
import {
  addItemToCart,
  changeCartItemQty,
  filterProducts,
  formatEuro,
  getCartCount,
  getCartSubtotal,
  isValidEmail,
} from "../utils/cart";
import { CartDrawer } from "./CartDrawer";
import { ProductShot, Scene } from "./Media";
import { ProductCard } from "./ProductCard";
import { StoreModals, type ActiveModal } from "./StoreModals";

const CART_STORAGE_KEY = "almgre_holm_cart_v1";

function loadInitialCart(): CartItem[] {
  if (typeof window === "undefined") return INITIAL_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return INITIAL_CART;
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : INITIAL_CART;
  } catch {
    return INITIAL_CART;
  }
}

export function AtelierNordPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const overlayOpenRef = useRef(false);
  const syncCursorRef = useRef<(() => void) | null>(null);
  const [small, setSmall] = useState(false);
  const [menu, setMenu] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("All");
  const [colors, setColors] = useState<number[]>(() => PRODUCTS.map(() => 0));
  const [picking, setPicking] = useState<number | null>(null);
  const [added, setAdded] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [status, setStatus] = useState("");
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [openHotspot, setOpenHotspot] = useState<number | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const count = getCartCount(cart);
  const subtotal = getCartSubtotal(cart);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [cart]);

  /* Scroll engine, reveals, cursor label. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const doc = root.ownerDocument;
    const win = doc.defaultView;
    if (!win) return;
    const reduce = win.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add("an-js");

    let restoreBody: (() => void) | null = null;
    const fixRaf = win.requestAnimationFrame(() => {
      const b = doc.body;
      const bs = win.getComputedStyle(b);
      const hs = win.getComputedStyle(doc.documentElement);
      if (hs.overflowX !== "visible" && (bs.overflowX === "hidden" || bs.overflowY === "auto")) {
        const prev = [b.style.overflowX, b.style.overflowY];
        b.style.overflowX = "clip";
        b.style.overflowY = "visible";
        restoreBody = () => {
          b.style.overflowX = prev[0];
          b.style.overflowY = prev[1];
        };
      }
    });

    const mast = root.querySelector<HTMLElement>(".an-mast");
    const look = root.querySelector<HTMLElement>(".an-look");
    const grid = root.querySelector<HTMLElement>(".an-look-grid");
    const stage = root.querySelector<HTMLElement>(".an-look-stage");
    const center = root.querySelector<HTMLElement>(`.an-tile-${LOOK_CENTER}`);
    let s0 = 1;
    let ox = 0;
    let oy = 0;
    let lookOn = false;

    const word = root.querySelector<HTMLElement>(".an-word");
    const fitWord = () => {
      if (!word || !mast) return;
      const lines = Array.from(word.querySelectorAll<HTMLElement>(".an-word-line"));
      word.style.fontSize = "100px";
      const widest = Math.max(...lines.map((l) => l.scrollWidth));
      const avail = mast.clientWidth - parseFloat(win.getComputedStyle(mast).paddingLeft) * 2;
      if (widest <= 0) return;
      const byWidth = ((100 * avail) / widest) * 0.995;
      const byHeight = win.innerWidth > 760 ? (win.innerHeight - 330) / 1.56 : Infinity;
      word.style.fontSize = `${Math.floor(Math.max(64, Math.min(byWidth, byHeight)))}px`;
    };
    doc.fonts?.ready.then(() => {
      fitWord();
    }).catch(() => {});

    const measure = () => {
      fitWord();
      lookOn = !reduce && win.innerWidth > 760;
      if (!grid || !center || !stage) return;
      grid.style.transform = "";
      if (!lookOn) {
        look?.classList.remove("is-zoom");
        return;
      }
      look?.classList.add("is-zoom");
      const cw = center.offsetWidth;
      const ch = center.offsetHeight;
      const cx = center.offsetLeft + cw / 2;
      const cy = center.offsetTop + ch / 2;
      grid.style.transformOrigin = `${cx}px ${cy}px`;
      s0 = Math.max(win.innerWidth / cw, win.innerHeight / ch) * 1.02;
      ox = stage.clientWidth / 2 - (grid.offsetLeft + cx);
      oy = stage.clientHeight / 2 - (grid.offsetTop + cy);
    };

    const label = root.querySelector<HTMLElement>(".an-cursor");
    let lastX = 0,
      lastY = 0,
      hasPointer = false,
      active = false;
    const syncCursor = (targetOverride?: Element | null) => {
      if (!label) return;
      if (!hasPointer) {
        if (active) {
          active = false;
        }
        label.classList.remove("is-ready", "is-view");
        return;
      }
      label.classList.add("is-ready");
      if (overlayOpenRef.current) {
        if (active) {
          active = false;
          label.classList.remove("is-view");
        }
        return;
      }
      const t = targetOverride !== undefined ? targetOverride : doc.elementFromPoint(lastX, lastY);
      const hit = Boolean(t?.closest?.("[data-an-view]") && !t.closest(".an-qa, .an-hot"));
      if (hit && !active) {
        active = true;
        label.classList.add("is-view");
      } else if (!hit && active) {
        active = false;
        label.classList.remove("is-view");
      }
    };
    syncCursorRef.current = () => syncCursor();

    let raf = 0;
    let lastSmall = false;
    const update = () => {
      raf = 0;
      const vh = win.innerHeight;
      const y = win.scrollY || doc.documentElement.scrollTop;
      const sm = y > 40;
      if (sm !== lastSmall) {
        lastSmall = sm;
        setSmall(sm);
      }
      if (mast && !reduce) {
        const r = mast.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
        mast.style.setProperty("--p", p.toFixed(4));
      }
      if (look && grid && lookOn) {
        const r = look.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
        const k = Math.min(1, p / 0.78);
        const e = 1 - Math.pow(1 - k, 3);
        const s = s0 + (1 - s0) * e;
        grid.style.transform = `translate3d(${(ox * (1 - e)).toFixed(1)}px, ${(oy * (1 - e)).toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
        look.style.setProperty("--e", e.toFixed(4));
      }
      syncCursor();
    };
    const onScroll = () => {
      if (!raf) raf = win.requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    let lenis: Lenis | null = null;
    let lRaf = 0;
    if (!reduce) {
      lenis = new Lenis({
        autoRaf: false,
        lerp: 0.085,
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on("scroll", update);
      const tickLenis = (time: number) => {
        lenis?.raf(time);
        lRaf = win.requestAnimationFrame(tickLenis);
      };
      lRaf = win.requestAnimationFrame(tickLenis);
    }

    const onAnchorClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = doc.querySelector<HTMLElement>(hash);
      if (!target) return;
      e.preventDefault();
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target);
      } else {
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      }
    };
    root.addEventListener("click", onAnchorClick);

    measure();
    update();
    win.addEventListener("scroll", onScroll, { passive: true });
    win.addEventListener("resize", onResize);

    const io = new win.IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    root.querySelectorAll("[data-an-rv]").forEach((el) => io.observe(el));

    const onMove = (e: PointerEvent) => {
      if ((e.pointerType !== "mouse" && e.pointerType !== "pen") || !label) return;
      hasPointer = true;
      lastX = e.clientX;
      lastY = e.clientY;
      label.style.translate = `${lastX.toFixed(1)}px ${lastY.toFixed(1)}px`;
      syncCursor(e.target as Element | null);
    };
    root.addEventListener("pointermove", onMove, { passive: true });
    const onLeave = () => {
      hasPointer = false;
      active = false;
      label?.classList.remove("is-ready", "is-view");
    };
    root.addEventListener("pointerleave", onLeave);
    win.addEventListener("blur", onLeave);

    return () => {
      win.cancelAnimationFrame(fixRaf);
      if (lRaf) win.cancelAnimationFrame(lRaf);
      if (raf) win.cancelAnimationFrame(raf);
      lenis?.destroy();
      lenisRef.current = null;
      syncCursorRef.current = null;
      root.removeEventListener("click", onAnchorClick);
      win.removeEventListener("scroll", onScroll);
      win.removeEventListener("resize", onResize);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      win.removeEventListener("blur", onLeave);
      io.disconnect();
      restoreBody?.();
      root.classList.remove("an-js");
    };
  }, []);

  // Pause Lenis background scrolling and sync custom cursor while cart drawer or modal is open
  useEffect(() => {
    const isOverlayOpen = open || activeModal !== null;
    overlayOpenRef.current = isOverlayOpen;
    syncCursorRef.current?.();
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isOverlayOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [open, activeModal]);

  // Ensure newly revealed cards when switching filters immediately become visible and refresh Lenis bounds
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.querySelectorAll(".an-grid [data-an-rv]").forEach((el) => el.classList.add("is-in"));
    lenisRef.current?.resize();
  }, [categoryFilter]);

  const handleSelectColor = (productIndex: number, swatchIndex: number) => {
    setColors((cs) => cs.map((v, k) => (k === productIndex ? swatchIndex : v)));
  };

  const addToCart = (pi: number, size: string) => {
    const p = PRODUCTS[pi];
    const c = p.swatches[colors[pi] ?? 0];
    setCart((cs) => addItemToCart(cs, p, c, size));
    setPicking(null);
    setAdded(pi);
    setBump((b) => b + 1);
    setStatus(`${p.name}, ${c.name}, size ${size} added to your bag.`);
    const win = rootRef.current?.ownerDocument.defaultView;
    win?.setTimeout(() => setOpen(true), 650);
    win?.setTimeout(() => setAdded((a) => (a === pi ? null : a)), 2600);
  };

  const handleChangeQty = (key: string, d: number) => {
    setCart((cs) => changeCartItemQty(cs, key, d));
  };

  const scrollToSection = (id: string, filter?: CategoryFilter) => {
    if (filter) setCategoryFilter(filter);
    setMenu(false);
    const target = rootRef.current?.querySelector<HTMLElement>(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target);
    } else {
      const reduce = rootRef.current?.ownerDocument.defaultView?.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    }
  };

  const filteredProducts = filterProducts(PRODUCTS, "", categoryFilter);
  const navLinks: { label: string; action: () => void }[] = [
    { label: "Women", action: () => scrollToSection("#an-shop", "Women") },
    { label: "Men", action: () => scrollToSection("#an-shop", "Men") },
    { label: "Knitwear", action: () => scrollToSection("#an-shop", "Knitwear") },
    { label: "Lookbook", action: () => scrollToSection("#an-look") },
    { label: "Journal", action: () => scrollToSection("#an-journal") },
  ];

  const word1 = "ALMGRE".split("");
  const word2 = "HOLM".split("");
  const dyOf = (i: number, w: number) => (w === 0 ? -1 : 1) * (40 + ((i * 53 + w * 31) % 110));
  const rotOf = (i: number, w: number) => (((i + w) % 3) - 1) * (2 + (i % 2) * 2);

  return (
    <div ref={rootRef} className="an">
      <a className="an-skip" href="#an-main">
        Skip to content
      </a>
      <span className="an-cursor" aria-hidden="true">
        <span className="an-cursor-txt">View</span>
      </span>

      <p className="an-announce">
        Complimentary shipping & returns across the EU over €400 · Repairs free for life
      </p>

      {/* NAV */}
      <header className={`an-nav${small ? " is-small" : ""}${menu ? " is-open" : ""}`}>
        <div className="an-nav-in">
          <nav className="an-nav-l" aria-label="Primary">
            <button
              type="button"
              className="an-burger"
              aria-expanded={menu}
              aria-label={menu ? "Close menu" : "Open menu"}
              onClick={() => setMenu((m) => !m)}
            >
              <span />
              <span />
            </button>
            {navLinks.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`an-nav-txt${categoryFilter === item.label ? " is-active" : ""}`}
                onClick={item.action}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <a href="#an-top" className="an-logo" aria-label="Almgre Holm, home">
            Almgre&nbsp;Holm
          </a>

          <div className="an-nav-r">
            <button
              type="button"
              className="an-nav-txt"
              onClick={() => setActiveModal({ type: "search" })}
            >
              Search
            </button>
            <button
              type="button"
              className="an-nav-txt"
              onClick={() => setActiveModal({ type: "account" })}
            >
              Account
            </button>
            <button
              type="button"
              className="an-bag-btn"
              onClick={() => setOpen(true)}
              aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
            >
              Bag{" "}
              <span key={bump} className={`an-bag-n${bump ? " is-bump" : ""}`}>
                {count}
              </span>
            </button>
          </div>
        </div>
        <div className="an-sheet" hidden={!menu}>
          {navLinks.map((item) => (
            <button key={item.label} type="button" onClick={item.action}>
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenu(false);
              setActiveModal({ type: "search" });
            }}
          >
            Search
          </button>
        </div>
      </header>

      <main id="an-main">
        {/* MASTHEAD */}
        <section id="an-top" className="an-mast" aria-labelledby="an-mast-title">
          <div className="an-mast-meta">
            <p>
              Autumn / Winter 2026
              <br />
              Collection 07, <em>Stillhet</em>
            </p>
            <p className="an-mast-meta-r">
              Designed in Stockholm
              <br />
              Made in Portugal & Italy
            </p>
          </div>
          <figure className="an-mast-img" data-an-view>
            <div className="an-mast-img-in an-grain">
              <Scene
                k="figure"
                eager
                label="Charcoal herringbone wool, draped in soft studio light"
              />
            </div>
            <figcaption>Look 07 · Sund Overcoat, Charcoal</figcaption>
          </figure>
          <h1 id="an-mast-title" className="an-word" aria-label="Almgre Holm">
            <span className="an-word-line" aria-hidden="true">
              {word1.map((c, i) => (
                <span
                  key={i}
                  className="an-ch"
                  style={
                    {
                      "--dy": dyOf(i, 0),
                      "--rot": rotOf(i, 0),
                      "--i": i,
                    } as CSSProperties
                  }
                >
                  <span>{c}</span>
                </span>
              ))}
            </span>
            <span className="an-word-line an-word-line-2" aria-hidden="true">
              {word2.map((c, i) => (
                <span
                  key={i}
                  className="an-ch"
                  style={
                    {
                      "--dy": dyOf(i, 1),
                      "--rot": rotOf(i, 1),
                      "--i": i + 6,
                    } as CSSProperties
                  }
                >
                  <span>{c}</span>
                </span>
              ))}
            </span>
          </h1>
          <div className="an-mast-foot">
            <p>
              Clothes for long winters and short light. Seven-year coats, knits you repair,
              nothing you need to explain.
            </p>
            <a href="#an-shop" className="an-btn an-btn-ink">
              Shop the collection <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>

        {/* STATEMENT */}
        <section className="an-statement" aria-label="About the collection">
          <p className="an-statement-n" data-an-rv>
            (01)
          </p>
          <p className="an-statement-t" data-an-rv>
            Stillhet is Swedish for <em>stillness</em>. Thirty-one pieces in five colours, cut
            from cloth woven within{" "}
            <span className="an-inline-img an-grain" aria-hidden="true">
              <Scene k="detail" label="" />
            </span>{" "}
            a day of where it was spun, built to be worn hard and mended, not replaced.
          </p>
        </section>

        {/* LOOKBOOK ZOOM */}
        <section id="an-look" className="an-look" aria-labelledby="an-look-title">
          <div className="an-look-stage">
            <div className="an-look-head">
              <h2 id="an-look-title" className="an-h2">
                Lookbook, AW26
              </h2>
              <p>Shot on Lysefjord and in Tyresta, October 2026</p>
            </div>
            <ul className="an-look-grid">
              {LOOKS.map((l, i) => (
                <li
                  key={l.k}
                  className={`an-tile an-tile-${i}`}
                  style={{ "--k": [140, -90, 200, 0, -160, 120, -60][i] } as CSSProperties}
                  data-an-view
                >
                  <div className="an-tile-img an-grain">
                    <Scene k={l.k} label={l.label} />
                  </div>
                  <p className="an-tile-cap">{l.cap}</p>
                </li>
              ))}
            </ul>
            <p className="an-look-over" aria-hidden="true">
              Stillhet
            </p>
          </div>
        </section>

        {/* SHOP */}
        <section id="an-shop" className="an-shop" aria-labelledby="an-shop-title">
          <div className="an-shop-head">
            <h2 id="an-shop-title" className="an-h2 an-h2-xl" data-an-rv>
              New in
            </h2>
            <p data-an-rv>
              Six pieces from Collection 07. Every garment ships with a repair card, send it back
              any time and we&apos;ll mend it free.
            </p>
            <button
              type="button"
              className="an-link"
              data-an-rv
              onClick={() => setActiveModal({ type: "search" })}
            >
              View all 31 pieces
            </button>
          </div>

          <div className="an-filter-bar">
            <div className="an-filter-tabs" role="group" aria-label="Filter by category">
              {(["All", "Women", "Men", "Knitwear"] as CategoryFilter[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={categoryFilter === cat ? "is-on" : ""}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <span className="an-filter-meta">{filteredProducts.length} pieces shown</span>
          </div>

          <p className="an-sr" aria-live="polite">
            {status}
          </p>
          <ul className={`an-grid${categoryFilter !== "All" ? " is-filtered" : ""}`}>
            {filteredProducts.map((p) => {
              const i = PRODUCTS.findIndex((item) => item.name === p.name);
              return (
                <ProductCard
                  key={p.name}
                  product={p}
                  index={i}
                  selectedColorIndex={colors[i] ?? 0}
                  isPicking={picking === i}
                  isAdded={added === i}
                  onSelectColor={handleSelectColor}
                  onTogglePick={(idx) => setPicking(picking === idx ? null : idx)}
                  onAddToCart={addToCart}
                  onOpenQuickView={(idx) => setActiveModal({ type: "product", productIndex: idx })}
                />
              );
            })}
          </ul>
        </section>

        {/* PRESS MARQUEE */}
        <section className="an-press" aria-label="Press">
          <div className="an-marquee">
            <div className="an-marquee-track">
              {[0, 1].map((k) => (
                <ul key={k} className="an-marquee-set" aria-hidden={k === 1}>
                  {QUOTES.map((q) => (
                    <li key={q.s}>
                      <blockquote>“{q.q}”</blockquote>
                      <cite>– {q.s}</cite>
                      <span className="an-star" aria-hidden="true">
                        ✳
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURE */}
        <section className="an-feature" aria-labelledby="an-feature-title">
          <div className="an-feature-media" data-an-view>
            <div className="an-feature-img an-grain">
              <ProductShot
                kind="coat"
                color={SW.charcoal.hex}
                label="Sund Overcoat, charcoal, front view"
              />
              {[
                { x: 47, y: 24, t: "Herringbone twill, 680 g/m wool" },
                { x: 57, y: 55, t: "Brushed by hand for a soft, even nap" },
                { x: 30, y: 70, t: "Lined in Bemberg cupro" },
              ].map((h, i) => (
                <button
                  key={i}
                  type="button"
                  className={`an-hot${openHotspot === i ? " is-open" : ""}`}
                  style={{ left: `${h.x}%`, top: `${h.y}%` }}
                  aria-label={h.t}
                  aria-expanded={openHotspot === i}
                  onClick={() => setOpenHotspot(openHotspot === i ? null : i)}
                >
                  <span aria-hidden="true">{i + 1}</span>
                  <em role="tooltip">{h.t}</em>
                </button>
              ))}
            </div>
          </div>
          <div className="an-feature-text">
            <p className="an-eyebrow" data-an-rv>
              The Sund Overcoat
            </p>
            <h2 id="an-feature-title" className="an-h2 an-h2-xl" data-an-rv>
              Seven winters, minimum.
            </h2>
            <p className="an-body" data-an-rv>
              A single-breasted coat in 680-gram herringbone, woven in Halland from wool shorn
              forty kilometres away. Canvassed through the chest, cut long enough to cover a blazer
              and roomy enough for a cable knit underneath.
            </p>
            <dl className="an-specs" data-an-rv>
              <div>
                <dt>Cloth</dt>
                <dd>100% wool herringbone, Kvarnby Spinneri</dd>
              </div>
              <div>
                <dt>Lining</dt>
                <dd>Bemberg cupro, body & sleeves</dd>
              </div>
              <div>
                <dt>Fit</dt>
                <dd>Relaxed. Model is 186 cm wearing M</dd>
              </div>
              <div>
                <dt>Made</dt>
                <dd>Guimarães, Portugal, 14 hours per coat</dd>
              </div>
              <div>
                <dt>Care</dt>
                <dd>Brush, air, steam. Free repairs for life</dd>
              </div>
            </dl>
            <div className="an-feature-cta" data-an-rv>
              <button
                type="button"
                className="an-btn an-btn-ink"
                onClick={() => addToCart(0, "M")}
              >
                Add to bag, {formatEuro(690)}
              </button>
              <button
                type="button"
                className="an-link"
                onClick={() => setActiveModal({ type: "sizeGuide" })}
              >
                Size guide
              </button>
            </div>
          </div>
        </section>

        {/* MATERIALS */}
        <section id="an-mat" className="an-mat" aria-labelledby="an-mat-title">
          <div className="an-mat-head">
            <p className="an-eyebrow" data-an-rv>
              (04) Materials
            </p>
            <h2 id="an-mat-title" className="an-h2" data-an-rv>
              Four cloths. Four mills. We have visited every one.
            </h2>
          </div>
          <ul className="an-mat-grid">
            {FABRICS.map((f, i) => (
              <li
                key={f.name}
                className="an-mat-card"
                data-an-rv
                style={{ "--d": `${i * 80}ms` } as CSSProperties}
              >
                <div className="an-mat-sw">
                  <span className={`an-tx ${f.cls}`} />
                </div>
                <h3 className="an-mat-name">{f.name}</h3>
                <p className="an-mat-from">{f.from}</p>
                <p className="an-mat-spec">{f.spec}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* JOURNAL */}
        <section id="an-journal" className="an-journal" aria-labelledby="an-journal-title">
          <div className="an-journal-head">
            <h2 id="an-journal-title" className="an-h2 an-h2-xl" data-an-rv>
              Journal
            </h2>
            <button
              type="button"
              className="an-link"
              data-an-rv
              onClick={() => setActiveModal({ type: "journal", storyIndex: 0 })}
            >
              All stories
            </button>
          </div>
          <ul className="an-journal-grid">
            {JOURNAL.map((j, i) => (
              <li
                key={j.t}
                className="an-story"
                data-an-rv
                style={{ "--d": `${i * 90}ms` } as CSSProperties}
              >
                <button
                  type="button"
                  onClick={() => setActiveModal({ type: "journal", storyIndex: i })}
                >
                  <div className="an-story-img an-grain" data-an-view>
                    <Scene
                      k={j.k}
                      label={
                        LOOKS.find((l) => l.k === j.k)?.label ?? "Almgre Holm journal story cover"
                      }
                    />
                  </div>
                  <p className="an-story-date">{j.date}</p>
                  <h3 className="an-story-t">{j.t}</h3>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="an-foot">
        <div className="an-foot-top">
          <form
            className="an-news"
            onSubmit={(e) => {
              e.preventDefault();
              if (isValidEmail(email)) setJoined(true);
            }}
          >
            <h2 className="an-news-t">Letters from the atelier</h2>
            <p className="an-news-s">
              New collections a week early, sample sales in Stockholm and Copenhagen. Twice a
              season, never more.
            </p>
            <label htmlFor="an-email" className="an-news-l">
              Email
            </label>
            <div className="an-news-row">
              <input
                id="an-email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={joined}
              />
              <button type="submit" disabled={joined}>
                {joined ? "Subscribed ✓" : "Subscribe"}
              </button>
            </div>
            <p className="an-news-note" aria-live="polite">
              {joined
                ? `Tack, the next letter goes to ${email}.`
                : "By subscribing you accept our privacy policy."}
            </p>
          </form>

          <div className="an-foot-cols">
            <div>
              <p className="an-foot-h">Stores</p>
              <ul>
                <li>Hornsgatan 54, Stockholm</li>
                <li>Ravnsborggade 9, København</li>
                <li>Markveien 35, Oslo</li>
              </ul>
            </div>
            <div>
              <p className="an-foot-h">Help</p>
              <ul>
                <li>
                  <button type="button" onClick={() => setOpen(true)}>
                    Shipping & returns
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal({ type: "account" })}>
                    Repairs
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal({ type: "sizeGuide" })}>
                    Size guide
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToSection("#an-mat")}>
                    Care
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal({ type: "account" })}>
                    Contact
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <p className="an-foot-h">Studio</p>
              <ul>
                <li>
                  <button type="button" onClick={() => scrollToSection("#an-top")}>
                    About
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollToSection("#an-mat")}>
                    Mills & makers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal({ type: "journal", storyIndex: 2 })}>
                    Impact report 2025
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal({ type: "journal", storyIndex: 0 })}>
                    Careers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal({ type: "search" })}>
                    Stockists
                  </button>
                </li>
              </ul>
            </div>
            <div>
              <p className="an-foot-h">Follow</p>
              <ul>
                <li>
                  <a href="#an-look">Instagram</a>
                </li>
                <li>
                  <a href="#an-look">Pinterest</a>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal({ type: "journal", storyIndex: 0 })}>
                    Spotify, Stillhet playlist
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <p className="an-foot-word" aria-hidden="true">
          ALMGRE HOLM
        </p>
        <div className="an-foot-legal">
          <span>© 2026 Almgre Holm AB · Org. nr 559301-4471 · Stockholm</span>
          <span>
            <a href="#an-top">Privacy</a>
            <a href="#an-top">Terms</a>
            <a href="#an-top">Cookies</a>
            <a href="#an-top">EUR € / English</a>
          </span>
        </div>
      </footer>

      <CartDrawer
        open={open}
        cart={cart}
        count={count}
        subtotal={subtotal}
        onClose={() => setOpen(false)}
        onChangeQty={handleChangeQty}
        onClearCart={() => setCart([])}
      />

      <StoreModals
        modal={activeModal}
        colors={colors}
        onClose={() => setActiveModal(null)}
        onSelectColor={handleSelectColor}
        onAddToCart={addToCart}
        onOpenProduct={(idx) => setActiveModal({ type: "product", productIndex: idx })}
        onSelectStory={(idx) => setActiveModal({ type: "journal", storyIndex: idx })}
      />
    </div>
  );
}
