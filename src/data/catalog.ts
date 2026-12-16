export type GKind = "coat" | "knit" | "trouser" | "shirt" | "scarf" | "bag";
export type SceneK = "figure" | "fjord" | "birch" | "stack" | "detail" | "window" | "still";
export type CategoryFilter = "All" | "Women" | "Men" | "Knitwear";

export type Swatch = {
  name: string;
  hex: string;
};

export type Product = {
  name: string;
  kind: GKind;
  price: number;
  tag?: string;
  swatches: Swatch[];
  fabric: string;
  layout: string;
  categories: Exclude<CategoryFilter, "All">[];
  origin: string;
  description: string;
};

export type CartItem = {
  key: string;
  name: string;
  kind: GKind;
  color: Swatch;
  size: string;
  price: number;
  qty: number;
};

export const FREE_SHIPPING_THRESHOLD = 400;

export const FABRIC_IMAGES: Record<GKind, string> = {
  coat: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=1200&q=85&sat=-100",
  knit: "https://images.unsplash.com/photo-1636716018705-90400d550a62?auto=format&fit=crop&w=1200&q=85&sat=-100",
  trouser: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1200&q=85&sat=-100",
  shirt: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1200&q=85&sat=-100",
  scarf: "https://images.unsplash.com/photo-1609803384069-19f3e5a70e75?auto=format&fit=crop&w=1200&q=85&sat=-100",
  bag: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=85&sat=-100",
};

export const SCENE_IMG: Record<SceneK, { src: string; w: number; h: number; pos: string; scale?: number }> = {
  figure: { src: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=1200&q=85&sat=-100", w: 1200, h: 1500, pos: "50% 30%" },
  fjord: { src: "https://images.unsplash.com/photo-1530194381009-673dc213e24f?auto=format&fit=crop&w=1920&q=85&sat=-100", w: 1920, h: 1080, pos: "50% 65%" },
  birch: { src: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=1200&q=85&sat=-100", w: 1200, h: 1500, pos: "50% 50%" },
  stack: { src: "https://images.unsplash.com/photo-1602706294170-1fed8eecd9f9?auto=format&fit=crop&w=1200&q=85&sat=-100", w: 1200, h: 1500, pos: "50% 50%" },
  detail: { src: "https://images.unsplash.com/photo-1591195854242-8804547cdcab?auto=format&fit=crop&w=1200&q=85&sat=-100", w: 1200, h: 1500, pos: "50% 50%" },
  window: { src: "https://images.unsplash.com/photo-1792541844474-e49059c13a25?auto=format&fit=crop&w=1200&q=85&sat=-100", w: 1200, h: 1500, pos: "50% 55%" },
  still: { src: "https://images.unsplash.com/photo-1605733513597-a8f8341084e6?auto=format&fit=crop&w=1200&q=85&sat=-100", w: 1200, h: 1500, pos: "50% 55%" },
};

export const SW = {
  ecru: { name: "Ecru", hex: "#E6E0D3" },
  stone: { name: "Stone", hex: "#A8A39A" },
  charcoal: { name: "Charcoal", hex: "#3A3A3A" },
  black: { name: "Black", hex: "#141414" },
  fog: { name: "Fog", hex: "#C9C9C6" },
  moss: { name: "Moss", hex: "#55574C" },
} satisfies Record<string, Swatch>;

export const PRODUCTS: Product[] = [
  {
    name: "Sund Overcoat",
    kind: "coat",
    price: 690,
    tag: "New",
    swatches: [SW.charcoal, SW.stone, SW.black],
    fabric: "Wool herringbone, 680 g/m",
    layout: "an-p-a",
    categories: ["Women", "Men"],
    origin: "Woven in Halland · Tailored in Guimarães",
    description:
      "A single-breasted coat in 680-gram herringbone wool, canvassed through the chest and lined in Bemberg cupro for effortless layering over heavy knitwear.",
  },
  {
    name: "Vind Cable Crew",
    kind: "knit",
    price: 230,
    swatches: [SW.ecru, SW.fog, SW.charcoal],
    fabric: "Extrafine merino",
    layout: "an-p-b",
    categories: ["Women", "Men", "Knitwear"],
    origin: "Spun in Biella · Knitted in Porto",
    description:
      "Eleven hours on the frame per sweater. Heavy five-gauge fisherman cables in 19.5-micron RWS merino with double-linked rib cuffs that keep their recovery.",
  },
  {
    name: "Ström Pleated Trouser",
    kind: "trouser",
    price: 260,
    swatches: [SW.black, SW.stone, SW.moss],
    fabric: "Wool twill",
    layout: "an-p-c",
    categories: ["Women", "Men"],
    origin: "Woven in Biella · Sewn in Guimarães",
    description:
      "Deep double front pleats and a straight, unhurried leg in high-twist wool twill that shrugs off rain and suitcase creases.",
  },
  {
    name: "Ljus Poplin Shirt",
    kind: "shirt",
    price: 160,
    tag: "Restocked",
    swatches: [SW.ecru, SW.fog, SW.black],
    fabric: "Organic cotton poplin",
    layout: "an-p-d",
    categories: ["Women", "Men"],
    origin: "Woven in Como · Sewn in Braga",
    description:
      "Crisp two-fold 120/2 GOTS organic cotton poplin with mother-of-pearl buttons, single-needle side seams, and a relaxed collar designed to sit neatly open or buttoned.",
  },
  {
    name: "Frost Check Scarf",
    kind: "scarf",
    price: 140,
    swatches: [SW.fog, SW.charcoal, SW.ecru],
    fabric: "Lambswool",
    layout: "an-p-e",
    categories: ["Women", "Men", "Knitwear"],
    origin: "Woven in Halland · Brushed with teasels",
    description:
      "Generously proportioned 210 × 45 cm winter scarf woven from first-shear lambswool and lightly brushed for a dry, lofty handfeel.",
  },
  {
    name: "Båt Leather Tote",
    kind: "bag",
    price: 320,
    swatches: [SW.black, SW.stone],
    fabric: "Vegetable-tanned leather",
    layout: "an-p-f",
    categories: ["Women", "Men"],
    origin: "Tanned in Tärnsjö · Saddled in Stockholm",
    description:
      "Full-grain Scandinavian bridle leather with hand-burnished edges, solid brass rivets, and an internal suspended pocket sized for a 16-inch laptop.",
  },
];

export const INITIAL_CART: CartItem[] = [
  {
    key: "Ström Pleated Trouser-Black-M",
    name: "Ström Pleated Trouser",
    kind: "trouser",
    color: SW.black,
    size: "M",
    price: 260,
    qty: 1,
  },
];

export const SIZES = ["XS", "S", "M", "L", "XL"];
export const ONE_SIZE: GKind[] = ["scarf", "bag"];

export const LOOKS: { k: SceneK; label: string; cap: string }[] = [
  { k: "birch", label: "Charcoal wool twill falling in raking light", cap: "Look 03, Ström Trouser" },
  { k: "stack", label: "Merino cable knit, draped over a plinth", cap: "Vind Cable Crew" },
  { k: "detail", label: "Close-up of the herringbone weave on the overcoat", cap: "Herringbone, 680 g/m" },
  { k: "fjord", label: "Wind-sculpted dunes at first light, in monochrome", cap: "Look 01, Råbjerg Mile, 06:40" },
  { k: "window", label: "Ceramics and a dried branch in window light", cap: "Frost Check Scarf" },
  { k: "figure", label: "Charcoal herringbone wool, studio light", cap: "Look 07" },
  { k: "still", label: "Vegetable-tanned black leather, close-up", cap: "Båt Tote" },
];
export const LOOK_CENTER = 3;

export const QUOTES = [
  { q: "The quietest coat of the season, and the one everyone asked about.", s: "Kvarter Magazine" },
  { q: "Scandinavian restraint, cut with a tailor's arrogance.", s: "The Northern Review" },
  { q: "Almgre Holm makes clothes you stop noticing, which is the point.", s: "Form & Fabric" },
  { q: "A knit you will hand down, not throw out.", s: "Studio Weekly" },
];

export const FABRICS = [
  { name: "Herringbone wool", from: "Kvarnby Spinneri, Halland", spec: "680 g/m · 100% wool", cls: "an-tx-hb" },
  { name: "Cable merino", from: "Filatura Orsi, Biella", spec: "19.5 µm · RWS certified", cls: "an-tx-knit" },
  { name: "Bouclé alpaca", from: "Andean co-op, Arequipa", spec: "62% alpaca · 38% wool", cls: "an-tx-boucle" },
  { name: "Cotton poplin", from: "Tessitura Vela, Como", spec: "120/2 · GOTS organic", cls: "an-tx-poplin" },
];

export type JournalStory = {
  k: SceneK;
  date: string;
  t: string;
  location: string;
  body: string[];
};

export const JOURNAL: JournalStory[] = [
  {
    k: "fjord",
    date: "14 Oct 2026",
    t: "Six days on Lysefjord: shooting AW26 in four hours of light a day",
    location: "Lysefjord & Råbjerg Mile",
    body: [
      "By mid-October along the western coast, the sun clears the ridge just before ten and drops behind the granite wall before two. Everything we needed to photograph for Collection 07 happened inside that narrow window of low, silver daylight.",
      "Rather than bringing studio strobes into the wind, we carried two medium-format film bodies and a pair of weighted coat stands. When cloth is woven at 680 grams per square metre, thirty knots of salt wind only reveals how the drape holds its line.",
    ],
  },
  {
    k: "stack",
    date: "2 Oct 2026",
    t: "Why our cable crew takes eleven hours to knit, and why we refuse to speed it up",
    location: "Porto Knitting Mill",
    body: [
      "Most commercial knitwear is knitted under high tension and pressed flat with steam so the machine can finish a panel in twenty minutes. Five washes later, the collar relaxes and the cables flatten.",
      "The Vind Cable Crew is run at half speed on five-gauge flat-bed frames so the 19.5-micron merino yarn relaxes between every stitch. Each collar is linked by hand, loop for loop, before being washed in soft mountain water.",
    ],
  },
  {
    k: "window",
    date: "19 Sep 2026",
    t: "Inside the Södermalm atelier: repairs, alterations and a very old Pfaff",
    location: "Hornsgatan 54, Stockholm",
    body: [
      "Every Almgre Holm garment carries a small linen card tucked into the inside pocket. Bring a torn cuff, a worn lining, or a missing horn button back to Hornsgatan—or post it from anywhere in Europe—and our repair room mends it free for life.",
      "Most days, three-quarters of what sits beside our 1968 Pfaff walking-foot machine are five-year-old overcoats coming back for fresh cupro sleeve linings and brushed hems before winter returns.",
    ],
  },
];

export const SIZE_GUIDE_ROWS = [
  { size: "XS", chestCm: "86–90", waistCm: "70–74", sleeveCm: "62", coatLengthCm: "112" },
  { size: "S", chestCm: "91–96", waistCm: "75–80", sleeveCm: "63.5", coatLengthCm: "114" },
  { size: "M", chestCm: "97–102", waistCm: "81–86", sleeveCm: "65", coatLengthCm: "116" },
  { size: "L", chestCm: "103–108", waistCm: "87–92", sleeveCm: "66.5", coatLengthCm: "118" },
  { size: "XL", chestCm: "109–114", waistCm: "93–98", sleeveCm: "68", coatLengthCm: "120" },
];
