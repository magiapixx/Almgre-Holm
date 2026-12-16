import {
  FREE_SHIPPING_THRESHOLD,
  type CartItem,
  type CategoryFilter,
  type GKind,
  type Product,
  type Swatch,
} from "../data/catalog";

export const formatEuro = (n: number): string => `€${n.toLocaleString("en-IE")}`;

export function buildCartKey(productName: string, colorName: string, size: string): string {
  return `${productName}-${colorName}-${size}`;
}

export function addItemToCart(
  cart: CartItem[],
  product: Pick<Product, "name" | "kind" | "price">,
  color: Swatch,
  size: string,
): CartItem[] {
  const key = buildCartKey(product.name, color.name, size);
  const existing = cart.find((item) => item.key === key);
  if (existing) {
    return cart.map((item) => (item.key === key ? { ...item, qty: item.qty + 1 } : item));
  }
  return [
    {
      key,
      name: product.name,
      kind: product.kind,
      color,
      size,
      price: product.price,
      qty: 1,
    },
    ...cart,
  ];
}

export function changeCartItemQty(cart: CartItem[], key: string, delta: number): CartItem[] {
  return cart
    .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);
}

export function getCartCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

export function getCartSubtotal(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.qty * item.price, 0);
}

export function getFreeShippingState(
  subtotal: number,
  threshold: number = FREE_SHIPPING_THRESHOLD,
): { unlocked: boolean; remaining: number; progress: number } {
  const safeSubtotal = Math.max(0, subtotal);
  const safeThreshold = Math.max(1, threshold);
  const unlocked = safeSubtotal >= safeThreshold;
  const remaining = unlocked ? 0 : safeThreshold - safeSubtotal;
  const progress = Math.min(1, safeSubtotal / safeThreshold);
  return { unlocked, remaining, progress };
}

export function isValidEmail(email: string): boolean {
  return /\S+@\S+\.\S+/.test(email.trim());
}

export function isSizeSoldOut(kind: GKind, sizeIndex: number): boolean {
  return kind === "coat" && sizeIndex === 0;
}

export function filterProducts(
  products: Product[],
  query: string,
  category: CategoryFilter = "All",
): Product[] {
  const normalized = query.trim().toLowerCase();
  return products.filter((product) => {
    const matchesCategory =
      category === "All" || product.categories.includes(category);
    if (!matchesCategory) return false;
    if (!normalized) return true;
    const haystack = [
      product.name,
      product.fabric,
      product.origin,
      ...product.swatches.map((s) => s.name),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
}
