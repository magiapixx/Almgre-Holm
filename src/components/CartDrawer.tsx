import { useEffect, useRef, useState } from "react";
import { FREE_SHIPPING_THRESHOLD, type CartItem } from "../data/catalog";
import { formatEuro, getFreeShippingState, isValidEmail } from "../utils/cart";
import { ProductShot } from "./Media";

type CartDrawerProps = {
  open: boolean;
  cart: CartItem[];
  count: number;
  subtotal: number;
  onClose: () => void;
  onChangeQty: (key: string, delta: number) => void;
  onClearCart: () => void;
};

type CheckoutPhase = "bag" | "checkout" | "confirmed";

export function CartDrawer({
  open,
  cart,
  count,
  subtotal,
  onClose,
  onChangeQty,
  onClearCart,
}: CartDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const springX = useRef({ x: 104, v: 0 });

  const [phase, setPhase] = useState<CheckoutPhase>("bag");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [city, setCity] = useState("");
  const [orderSummary, setOrderSummary] = useState<{
    orderId: string;
    total: number;
    items: CartItem[];
    email: string;
  } | null>(null);
  const [formError, setFormError] = useState("");

  const shipping = getFreeShippingState(subtotal, FREE_SHIPPING_THRESHOLD);

  useEffect(() => {
    if (!open && phase === "confirmed") {
      setPhase("bag");
    }
  }, [open, phase]);

  useEffect(() => {
    const el = drawerRef.current;
    const win = el?.ownerDocument.defaultView;
    if (!el || !win) return;
    const reduce = win.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = open ? 0 : 104;
    const st = springX.current;
    let raf = 0;
    let last = 0;
    const paint = () => {
      el.style.transform = `translate3d(${st.x.toFixed(2)}%, 0, 0)`;
    };
    if (reduce) {
      st.x = target;
      st.v = 0;
      paint();
    } else {
      const tick = (now: number) => {
        const dt = Math.min(0.032, (now - (last || now)) / 1000) || 0.016;
        last = now;
        const a = 380 * (target - st.x) - 30 * st.v;
        st.v += a * dt;
        st.x += st.v * dt;
        paint();
        if (Math.abs(target - st.x) > 0.05 || Math.abs(st.v) > 0.05) {
          raf = win.requestAnimationFrame(tick);
        } else {
          st.x = target;
          st.v = 0;
          paint();
        }
      };
      raf = win.requestAnimationFrame(tick);
    }

    if (open) {
      lastFocus.current = el.ownerDocument.activeElement as HTMLElement | null;
      win.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60);
    } else if (lastFocus.current) {
      lastFocus.current.focus?.({ preventScroll: true });
      lastFocus.current = null;
    }

    const onKey = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const focusables = Array.from(
          el.querySelectorAll<HTMLElement>("button, a[href], input"),
        ).filter((n) => !n.hasAttribute("disabled"));
        if (!focusables.length) return;
        const first = focusables[0];
        const lastEl = focusables[focusables.length - 1];
        const act = el.ownerDocument.activeElement;
        if (e.shiftKey && act === first) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && act === lastEl) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    el.ownerDocument.addEventListener("keydown", onKey);
    return () => {
      win.cancelAnimationFrame(raf);
      el.ownerDocument.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !isValidEmail(customerEmail) || !city.trim()) {
      setFormError("Please enter your full name, a valid email address, and city.");
      return;
    }
    setFormError("");
    setOrderSummary({
      orderId: "AH-0742",
      total: subtotal,
      items: cart,
      email: customerEmail.trim(),
    });
    onClearCart();
    setPhase("confirmed");
  };

  return (
    <>
      <div
        className={`an-scrim${open ? " is-on" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={drawerRef}
        className={`an-drawer${open ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="an-bag-title"
        aria-hidden={!open}
        data-lenis-prevent
        style={{ transform: "translate3d(104%,0,0)" }}
      >
        <div className="an-drawer-head">
          <h2 id="an-bag-title" className="an-drawer-t">
            {phase === "confirmed" ? "Order" : phase === "checkout" ? "Checkout" : "Bag"}{" "}
            {phase === "bag" && <span>({count})</span>}
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="an-x"
            onClick={onClose}
            aria-label="Close bag"
            tabIndex={open ? 0 : -1}
          >
            <span />
            <span />
          </button>
        </div>

        {phase === "bag" && (
          <>
            <div className="an-ship">
              <p>
                {shipping.unlocked
                  ? "You've unlocked free shipping."
                  : `You're ${formatEuro(shipping.remaining)} away from free shipping.`}
              </p>
              <span className="an-ship-bar">
                <i style={{ transform: `scaleX(${shipping.progress})` }} />
              </span>
            </div>

            <ul className="an-lines">
              {cart.length === 0 && <li className="an-empty">Your bag is empty.</li>}
              {cart.map((c) => (
                <li key={c.key} className="an-line">
                  <div className="an-line-img">
                    <ProductShot kind={c.kind} color={c.color.hex} label="" />
                  </div>
                  <div className="an-line-info">
                    <p className="an-line-name">{c.name}</p>
                    <p className="an-line-meta">
                      {c.color.name} · {c.size}
                    </p>
                    <div className="an-qty">
                      <button
                        type="button"
                        onClick={() => onChangeQty(c.key, -1)}
                        aria-label={`Remove one ${c.name}`}
                        tabIndex={open ? 0 : -1}
                      >
                        −
                      </button>
                      <span>{c.qty}</span>
                      <button
                        type="button"
                        onClick={() => onChangeQty(c.key, 1)}
                        aria-label={`Add one ${c.name}`}
                        tabIndex={open ? 0 : -1}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <p className="an-line-price">{formatEuro(c.price * c.qty)}</p>
                </li>
              ))}
            </ul>

            <div className="an-drawer-foot">
              <p className="an-sub">
                <span>Subtotal</span>
                <span>{formatEuro(subtotal)}</span>
              </p>
              <p className="an-sub-note">
                Taxes included. Free repairs card enclosed with every order.
              </p>
              <button
                type="button"
                className="an-btn an-btn-ink an-btn-block"
                disabled={!cart.length}
                tabIndex={open ? 0 : -1}
                onClick={() => setPhase("checkout")}
              >
                Checkout
              </button>
            </div>
          </>
        )}

        {phase === "checkout" && (
          <form className="an-lines" onSubmit={handlePlaceOrder} noValidate>
            <div style={{ padding: "16px 0" }}>
              <p className="an-eyebrow">Stockholm Dispatch · Collection 07</p>
              <div className="an-checkout-box" style={{ marginTop: "14px" }}>
                <div className="an-checkout-field" style={{ marginTop: 0 }}>
                  <label htmlFor="an-co-name">Full name</label>
                  <input
                    id="an-co-name"
                    type="text"
                    required
                    placeholder="Astrid Lindqvist"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    tabIndex={open ? 0 : -1}
                  />
                </div>
                <div className="an-checkout-field">
                  <label htmlFor="an-co-email">Email</label>
                  <input
                    id="an-co-email"
                    type="email"
                    required
                    placeholder="name@domain.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    tabIndex={open ? 0 : -1}
                  />
                </div>
                <div className="an-checkout-field">
                  <label htmlFor="an-co-city">Delivery City & Country</label>
                  <input
                    id="an-co-city"
                    type="text"
                    required
                    placeholder="Stockholm, Sweden"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    tabIndex={open ? 0 : -1}
                  />
                </div>
                {formError && (
                  <p style={{ marginTop: "12px", fontSize: "13px", color: "#991b1b" }}>
                    {formError}
                  </p>
                )}
              </div>

              <div style={{ marginTop: "24px", borderTop: "1px solid var(--an-line)", paddingTop: "16px" }}>
                <p className="an-sub">
                  <span>Order Total ({count})</span>
                  <span>{formatEuro(subtotal)}</span>
                </p>
                <p className="an-sub-note">
                  {shipping.unlocked ? "Complimentary EU courier delivery." : "Standard EU courier (€15 included at dispatch)."}
                </p>
                <div style={{ display: "grid", gap: "10px", marginTop: "16px" }}>
                  <button
                    type="submit"
                    className="an-btn an-btn-ink an-btn-block"
                    tabIndex={open ? 0 : -1}
                  >
                    Confirm order · {formatEuro(subtotal)}
                  </button>
                  <button
                    type="button"
                    className="an-btn an-btn-outline an-btn-block"
                    onClick={() => setPhase("bag")}
                    tabIndex={open ? 0 : -1}
                  >
                    Back to bag
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {phase === "confirmed" && orderSummary && (
          <div className="an-lines" style={{ paddingTop: "24px" }}>
            <p className="an-eyebrow">Order #{orderSummary.orderId} Confirmed</p>
            <h3 className="an-h2" style={{ fontSize: "38px", marginTop: "10px" }}>
              Preparing shipment
            </h3>
            <p className="an-body" style={{ marginTop: "12px", fontSize: "14px" }}>
              Confirmation sent to {orderSummary.email}. Your linen repair card is packed alongside your garments at Hornsgatan 54.
            </p>
            <ul style={{ marginTop: "24px", borderTop: "1px solid var(--an-line)" }}>
              {orderSummary.items.map((item) => (
                <li
                  key={item.key}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px 0",
                    borderBottom: "1px solid var(--an-line)",
                    fontSize: "13px",
                  }}
                >
                  <span>
                    {item.qty} × {item.name} ({item.color.name}, {item.size})
                  </span>
                  <span style={{ fontVariantNumeric: "tabular-nums" }}>
                    {formatEuro(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="an-sub" style={{ marginTop: "16px" }}>
              <span>Total paid</span>
              <span>{formatEuro(orderSummary.total)}</span>
            </p>
            <button
              type="button"
              className="an-btn an-btn-ink an-btn-block"
              style={{ marginTop: "28px" }}
              onClick={() => {
                setPhase("bag");
                onClose();
              }}
              tabIndex={open ? 0 : -1}
            >
              Return to collection
            </button>
          </div>
        )}
      </div>
    </>
  );
}
