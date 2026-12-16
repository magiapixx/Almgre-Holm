import test from "node:test";
import assert from "node:assert/strict";
import { INITIAL_CART, PRODUCTS, SW } from "../data/catalog";
import {
  addItemToCart,
  buildCartKey,
  changeCartItemQty,
  filterProducts,
  formatEuro,
  getCartCount,
  getCartSubtotal,
  getFreeShippingState,
  isSizeSoldOut,
  isValidEmail,
} from "./cart";

test("formatEuro formats prices with Euro symbol", () => {
  assert.equal(formatEuro(690), "€690");
  assert.equal(formatEuro(1250), "€1,250");
});

test("addItemToCart inserts new item and increments existing item quantity", () => {
  const coat = PRODUCTS[0];
  const afterAdd = addItemToCart(INITIAL_CART, coat, SW.stone, "M");
  assert.equal(afterAdd.length, 2);
  assert.equal(afterAdd[0].key, buildCartKey(coat.name, SW.stone.name, "M"));
  assert.equal(getCartCount(afterAdd), 2);
  assert.equal(getCartSubtotal(afterAdd), 260 + 690);

  const afterRepeat = addItemToCart(afterAdd, coat, SW.stone, "M");
  assert.equal(afterRepeat.length, 2);
  assert.equal(afterRepeat[0].qty, 2);
  assert.equal(getCartCount(afterRepeat), 3);
  assert.equal(getCartSubtotal(afterRepeat), 260 + 690 * 2);
});

test("changeCartItemQty increments, decrements, and removes items at zero", () => {
  const key = INITIAL_CART[0].key;
  const two = changeCartItemQty(INITIAL_CART, key, 1);
  assert.equal(two[0].qty, 2);

  const one = changeCartItemQty(two, key, -1);
  assert.equal(one[0].qty, 1);

  const empty = changeCartItemQty(one, key, -1);
  assert.equal(empty.length, 0);
  assert.equal(getCartCount(empty), 0);
  assert.equal(getCartSubtotal(empty), 0);
});

test("getFreeShippingState calculates threshold and progress accurately", () => {
  const under = getFreeShippingState(260, 400);
  assert.equal(under.unlocked, false);
  assert.equal(under.remaining, 140);
  assert.equal(under.progress, 260 / 400);

  const exact = getFreeShippingState(400, 400);
  assert.equal(exact.unlocked, true);
  assert.equal(exact.remaining, 0);
  assert.equal(exact.progress, 1);

  const over = getFreeShippingState(950, 400);
  assert.equal(over.unlocked, true);
  assert.equal(over.remaining, 0);
  assert.equal(over.progress, 1);
});

test("isSizeSoldOut marks XS coat as sold out", () => {
  assert.equal(isSizeSoldOut("coat", 0), true);
  assert.equal(isSizeSoldOut("coat", 2), false);
  assert.equal(isSizeSoldOut("knit", 0), false);
});

test("isValidEmail validates basic email format", () => {
  assert.equal(isValidEmail("name@domain.com"), true);
  assert.equal(isValidEmail("  user@almgre-holm.se "), true);
  assert.equal(isValidEmail("invalid"), false);
  assert.equal(isValidEmail(""), false);
});

test("filterProducts matches query across name, fabric, and swatches", () => {
  assert.equal(filterProducts(PRODUCTS, "").length, 6);
  assert.equal(filterProducts(PRODUCTS, "merino").length, 1);
  assert.equal(filterProducts(PRODUCTS, "moss")[0].name, "Ström Pleated Trouser");
  assert.equal(filterProducts(PRODUCTS, "", "Knitwear").length, 2);
});
