import type { CSSProperties } from "react";
import { ONE_SIZE, SIZES, type Product } from "../data/catalog";
import { formatEuro, isSizeSoldOut } from "../utils/cart";
import { ProductShot } from "./Media";

type ProductCardProps = {
  product: Product;
  index: number;
  selectedColorIndex: number;
  isPicking: boolean;
  isAdded: boolean;
  onSelectColor: (productIndex: number, swatchIndex: number) => void;
  onTogglePick: (productIndex: number) => void;
  onAddToCart: (productIndex: number, size: string) => void;
  onOpenQuickView: (productIndex: number) => void;
};

export function ProductCard({
  product,
  index,
  selectedColorIndex,
  isPicking,
  isAdded,
  onSelectColor,
  onTogglePick,
  onAddToCart,
  onOpenQuickView,
}: ProductCardProps) {
  const color = product.swatches[selectedColorIndex] ?? product.swatches[0];
  const oneSize = ONE_SIZE.includes(product.kind);

  return (
    <li className={`an-card ${product.layout}`} data-an-rv>
      <div className="an-card-media" data-an-view>
        <button
          type="button"
          className="an-card-img an-grain"
          aria-label={`View ${product.name} in ${color.name}, ${formatEuro(product.price)}`}
          onClick={() => onOpenQuickView(index)}
        >
          <ProductShot
            kind={product.kind}
            color={color.hex}
            label={`${product.name} in ${color.name}`}
          />
        </button>
        {product.tag && <span className="an-tag">{product.tag}</span>}
        <div className={`an-qa${isPicking ? " is-pick" : ""}${isAdded ? " is-added" : ""}`}>
          <button
            type="button"
            className="an-qa-main"
            aria-expanded={oneSize ? undefined : isPicking}
            onClick={() => (oneSize ? onAddToCart(index, "One size") : onTogglePick(index))}
            disabled={isAdded}
          >
            <span className="an-qa-plus" aria-hidden="true" />
            <span className="an-qa-txt">
              {isAdded ? "Added" : oneSize ? "Add to bag" : "Quick add"}
            </span>
          </button>
          {!oneSize && (
            <div
              className="an-qa-sizes"
              role="group"
              aria-label={`Choose size for ${product.name}`}
              aria-hidden={!isPicking}
            >
              {SIZES.map((size, sizeIndex) => {
                const soldOut = isSizeSoldOut(product.kind, sizeIndex);
                return (
                  <button
                    key={size}
                    type="button"
                    tabIndex={isPicking ? 0 : -1}
                    disabled={soldOut}
                    onClick={() => onAddToCart(index, size)}
                    aria-label={`Size ${size}${soldOut ? ", sold out" : ""}`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="an-card-info">
        <div>
          <h3 className="an-card-name">
            <button
              type="button"
              className="an-card-name-btn"
              onClick={() => onOpenQuickView(index)}
            >
              {product.name}
            </button>
          </h3>
          <p className="an-card-fab">
            {product.fabric} ·{" "}
            <span key={color.name} className="an-card-col">
              {color.name}
            </span>
          </p>
        </div>
        <p className="an-card-price">{formatEuro(product.price)}</p>
      </div>

      <div className="an-sw" role="group" aria-label={`Colour for ${product.name}`}>
        {product.swatches.map((swatch, swatchIndex) => (
          <button
            key={swatch.name}
            type="button"
            aria-label={swatch.name}
            aria-pressed={selectedColorIndex === swatchIndex}
            className={selectedColorIndex === swatchIndex ? "is-on" : ""}
            style={{ "--c": swatch.hex } as CSSProperties}
            onClick={() => onSelectColor(index, swatchIndex)}
          />
        ))}
      </div>
    </li>
  );
}
