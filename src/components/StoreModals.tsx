import { useEffect, useState, type CSSProperties } from "react";
import {
  JOURNAL,
  ONE_SIZE,
  PRODUCTS,
  SIZE_GUIDE_ROWS,
  SIZES,
  type CategoryFilter,
  type JournalStory,
} from "../data/catalog";
import { filterProducts, formatEuro, isSizeSoldOut } from "../utils/cart";
import { ProductShot, Scene } from "./Media";

export type ActiveModal =
  | { type: "product"; productIndex: number }
  | { type: "search" }
  | { type: "sizeGuide" }
  | { type: "journal"; storyIndex: number }
  | { type: "account" }
  | null;

type StoreModalsProps = {
  modal: ActiveModal;
  colors: number[];
  onClose: () => void;
  onSelectColor: (productIndex: number, swatchIndex: number) => void;
  onAddToCart: (productIndex: number, size: string) => void;
  onOpenProduct: (productIndex: number) => void;
  onSelectStory: (storyIndex: number) => void;
};

export function StoreModals({
  modal,
  colors,
  onClose,
  onSelectColor,
  onAddToCart,
  onOpenProduct,
  onSelectStory,
}: StoreModalsProps) {
  const [selectedSize, setSelectedSize] = useState("M");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState<CategoryFilter>("All");
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const [repairSerial, setRepairSerial] = useState("");
  const [repairStatus, setRepairStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!modal) return;
    if (modal.type === "product") {
      const p = PRODUCTS[modal.productIndex];
      setSelectedSize(ONE_SIZE.includes(p.kind) ? "One size" : "M");
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal, onClose]);

  if (!modal) return null;

  const toInches = (val: string) =>
    val
      .split("–")
      .map((n) => (parseFloat(n) / 2.54).toFixed(1))
      .join("–");

  return (
    <div
      className="an-modal-wrap"
      role="presentation"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {modal.type === "product" && (() => {
        const idx = modal.productIndex;
        const p = PRODUCTS[idx];
        const colorIdx = colors[idx] ?? 0;
        const color = p.swatches[colorIdx] ?? p.swatches[0];
        const oneSize = ONE_SIZE.includes(p.kind);
        return (
          <div
            className="an-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="an-qv-title"
          >
            <div className="an-modal-head">
              <h2 id="an-qv-title" className="an-modal-title">
                {p.name}
              </h2>
              <button type="button" className="an-x" onClick={onClose} aria-label="Close product view">
                <span />
                <span />
              </button>
            </div>
            <div className="an-modal-body">
              <div className="an-qv">
                <div className="an-qv-media an-grain">
                  <ProductShot kind={p.kind} color={color.hex} label={`${p.name} in ${color.name}`} />
                </div>
                <div>
                  <p className="an-eyebrow">{p.origin}</p>
                  <p className="an-card-price" style={{ fontSize: "20px", marginTop: "8px" }}>
                    {formatEuro(p.price)}
                  </p>
                  <p className="an-qv-desc">{p.description}</p>

                  <div style={{ marginTop: "24px" }}>
                    <p className="an-eyebrow">
                      Colour · {color.name}
                    </p>
                    <div className="an-sw" role="group" aria-label={`Colour for ${p.name}`}>
                      {p.swatches.map((s, si) => (
                        <button
                          key={s.name}
                          type="button"
                          aria-label={s.name}
                          aria-pressed={colorIdx === si}
                          className={colorIdx === si ? "is-on" : ""}
                          style={{ "--c": s.hex } as CSSProperties}
                          onClick={() => onSelectColor(idx, si)}
                        />
                      ))}
                    </div>
                  </div>

                  {!oneSize && (
                    <div style={{ marginTop: "24px" }}>
                      <p className="an-eyebrow">Size</p>
                      <div className="an-qv-sizes" role="group" aria-label="Select size">
                        {SIZES.map((s, si) => {
                          const soldOut = isSizeSoldOut(p.kind, si);
                          return (
                            <button
                              key={s}
                              type="button"
                              disabled={soldOut}
                              className={selectedSize === s ? "is-on" : ""}
                              onClick={() => setSelectedSize(s)}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div style={{ marginTop: "28px" }}>
                    <button
                      type="button"
                      className="an-btn an-btn-ink an-btn-block"
                      onClick={() => {
                        onAddToCart(idx, oneSize ? "One size" : selectedSize);
                        onClose();
                      }}
                    >
                      Add to bag · {formatEuro(p.price)}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {modal.type === "search" && (() => {
        const results = filterProducts(PRODUCTS, searchQuery, searchCategory);
        const categories: CategoryFilter[] = ["All", "Women", "Men", "Knitwear"];
        return (
          <div
            className="an-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="an-search-title"
          >
            <div className="an-modal-head">
              <h2 id="an-search-title" className="an-modal-title">
                Collection 07 Archive
              </h2>
              <button type="button" className="an-x" onClick={onClose} aria-label="Close search">
                <span />
                <span />
              </button>
            </div>
            <div className="an-modal-body">
              <label htmlFor="an-search-field" className="an-sr">
                Search garments and fabrics
              </label>
              <input
                id="an-search-field"
                type="search"
                className="an-search-input"
                placeholder="Search wool, merino, overcoat, ecru..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              <div className="an-filter-bar" style={{ marginTop: "20px", marginBottom: "0" }}>
                <div className="an-filter-tabs" role="group" aria-label="Filter collection">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={searchCategory === cat ? "is-on" : ""}
                      onClick={() => setSearchCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <span className="an-filter-meta">{results.length} pieces</span>
              </div>

              {results.length === 0 ? (
                <p className="an-empty">No pieces match "{searchQuery}".</p>
              ) : (
                <div className="an-search-list">
                  {results.map((p) => {
                    const idx = PRODUCTS.findIndex((item) => item.name === p.name);
                    const c = p.swatches[colors[idx] ?? 0];
                    return (
                      <button
                        key={p.name}
                        type="button"
                        className="an-search-item"
                        onClick={() => onOpenProduct(idx)}
                      >
                        <div className="an-line-img">
                          <ProductShot kind={p.kind} color={c.hex} label="" />
                        </div>
                        <div>
                          <p className="an-line-name">{p.name}</p>
                          <p className="an-line-meta">
                            {p.fabric} · {c.name}
                          </p>
                          <p className="an-line-price" style={{ marginTop: "6px" }}>
                            {formatEuro(p.price)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {modal.type === "sizeGuide" && (
        <div
          className="an-modal an-modal-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="an-sg-title"
        >
          <div className="an-modal-head">
            <h2 id="an-sg-title" className="an-modal-title">
              Size Guide
            </h2>
            <button type="button" className="an-x" onClick={onClose} aria-label="Close size guide">
              <span />
              <span />
            </button>
          </div>
          <div className="an-modal-body">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px" }}>
              <p className="an-body" style={{ fontSize: "14px" }}>
                Unisex Scandinavian block, cut with ease for winter layering.
              </p>
              <div className="an-filter-tabs" role="group" aria-label="Measurement units">
                <button
                  type="button"
                  className={unit === "cm" ? "is-on" : ""}
                  onClick={() => setUnit("cm")}
                >
                  CM
                </button>
                <button
                  type="button"
                  className={unit === "in" ? "is-on" : ""}
                  onClick={() => setUnit("in")}
                >
                  IN
                </button>
              </div>
            </div>

            <table className="an-table">
              <thead>
                <tr>
                  <th>Size</th>
                  <th>Chest ({unit})</th>
                  <th>Waist ({unit})</th>
                  <th>Sleeve ({unit})</th>
                  <th>Coat Length ({unit})</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE_ROWS.map((row) => (
                  <tr key={row.size}>
                    <td>{row.size}</td>
                    <td>{unit === "cm" ? row.chestCm : toInches(row.chestCm)}</td>
                    <td>{unit === "cm" ? row.waistCm : toInches(row.waistCm)}</td>
                    <td>{unit === "cm" ? row.sleeveCm : toInches(row.sleeveCm)}</td>
                    <td>{unit === "cm" ? row.coatLengthCm : toInches(row.coatLengthCm)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal.type === "journal" && (() => {
        const story: JournalStory = JOURNAL[modal.storyIndex] ?? JOURNAL[0];
        return (
          <div
            className="an-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="an-jr-title"
          >
            <div className="an-modal-head">
              <h2 id="an-jr-title" className="an-modal-title">
                Journal · {story.date}
              </h2>
              <button type="button" className="an-x" onClick={onClose} aria-label="Close journal story">
                <span />
                <span />
              </button>
            </div>
            <div className="an-modal-body">
              <p className="an-eyebrow">{story.location}</p>
              <h3 className="an-h2" style={{ fontSize: "clamp(32px, 4vw, 52px)", marginTop: "10px" }}>
                {story.t}
              </h3>
              <div className="an-story-img an-grain" style={{ marginTop: "24px", aspectRatio: "16 / 10" }}>
                <Scene k={story.k} label={story.t} />
              </div>
              <div style={{ marginTop: "24px", display: "grid", gap: "16px", maxWidth: "62ch" }}>
                {story.body.map((para, i) => (
                  <p key={i} className="an-body">
                    {para}
                  </p>
                ))}
              </div>
              <div
                style={{
                  marginTop: "32px",
                  paddingTop: "18px",
                  borderTop: "1px solid var(--an-line)",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "18px",
                }}
              >
                {JOURNAL.map((j, i) => (
                  <button
                    key={j.t}
                    type="button"
                    className="an-link"
                    style={{ opacity: i === modal.storyIndex ? 1 : 0.6 }}
                    onClick={() => onSelectStory(i)}
                  >
                    0{i + 1}. {j.date}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {modal.type === "account" && (
        <div
          className="an-modal an-modal-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="an-acc-title"
        >
          <div className="an-modal-head">
            <h2 id="an-acc-title" className="an-modal-title">
              Almgre Repair Pass
            </h2>
            <button type="button" className="an-x" onClick={onClose} aria-label="Close repair pass">
              <span />
              <span />
            </button>
          </div>
          <div className="an-modal-body">
            <p className="an-eyebrow">Lifetime Mending · Södermalm, Stockholm</p>
            <p className="an-body" style={{ marginTop: "12px" }}>
              Every Almgre Holm garment carries an individual lot code on its interior linen card. Enter your card number to register a repair or check turnaround at Hornsgatan 54.
            </p>
            <form
              style={{ marginTop: "24px" }}
              onSubmit={(e) => {
                e.preventDefault();
                if (!repairSerial.trim()) return;
                setRepairStatus(
                  `Card ${repairSerial.trim().toUpperCase()} verified — eligible for complimentary lining, button, and seam mending at Stockholm, København, or Oslo.`,
                );
              }}
            >
              <label htmlFor="an-repair-code" className="an-eyebrow" style={{ display: "block" }}>
                Garment Repair Card Code
              </label>
              <div style={{ display: "flex", gap: "12px", marginTop: "10px", alignItems: "flex-end" }}>
                <input
                  id="an-repair-code"
                  type="text"
                  required
                  placeholder="AH-07-419"
                  value={repairSerial}
                  onChange={(e) => setRepairSerial(e.target.value)}
                  style={{
                    flex: 1,
                    height: "48px",
                    borderBottom: "1px solid var(--an-ink)",
                    font: "400 16px/1 var(--an-sans)",
                    outline: "none",
                  }}
                />
                <button type="submit" className="an-btn an-btn-ink">
                  Verify card
                </button>
              </div>
              {repairStatus && (
                <p style={{ marginTop: "16px", fontSize: "14px", color: "var(--an-ink)" }} aria-live="polite">
                  {repairStatus}
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
