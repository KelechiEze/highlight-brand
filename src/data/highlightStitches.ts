export type CurrencyCode = 'NGN' | 'USD';

export interface ProductVariant {
  id: number;
  available: boolean;
  optionValue: string;
}

export interface CatalogProduct {
  id: string;
  name: string;
  vendorLine: string;
  category: string;
  craftNote: string;
  priceNgn: number;
  priceUsd: number;
  optionLegend: string;
  sizes: string[];
  image: string;
  width: number;
  height: number;
  mobileWidth: number;
  mobileHeight: number;
  variants: ProductVariant[];
}

export interface LookPin {
  number: 1 | 2 | 3;
  productId: string;
  leftPct: number;
  topPct: number;
}

export interface LookItemConfig {
  cardNumber: 1 | 2 | 3;
  productId: string;
  tag?: string;
}

export interface RunwayLook {
  index: number;
  key: string;
  name: string;
  district: string;
  description: string;
  modelSrc640: string;
  modelSrc1080: string;
  items: LookItemConfig[];
  pins: LookPin[];
}

export interface BagEntry {
  variantId: number;
  productId: string;
  size: string;
  quantity: number;
}

export const BRAND_CONTACT = {
  name: 'Highlight Stitches',
  fullName: 'Highlight Stitches & General Merchandise',
  phoneDisplay: '0817 266 1636',
  phoneHref: 'tel:+2348172661636',
  whatsappSecondary: '0813 438 5718',
  email: 'mollaaab@gmail.com',
  website: 'realbluetech.com',
  location: 'Lagos, Nigeria · Nationwide Delivery',
};

export const PRODUCTS: Record<string, CatalogProduct> = {
  'senator-kaftan-rose': {
    id: 'senator-kaftan-rose',
    name: 'Signature Senator Kaftan',
    vendorLine: 'Highlight Stitches · Bespoke Senator',
    category: 'Senator Kaftan',
    craftNote: 'Tailored cashmere-blend Senator tunic with contrast piping and geometric chest tabs.',
    priceNgn: 85000,
    priceUsd: 95,
    optionLegend: 'Size',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-sweatshirt.webp',
    width: 400,
    height: 581,
    mobileWidth: 160,
    mobileHeight: 232,
    variants: [
      { id: 56835806396721, available: true, optionValue: 'S' },
      { id: 56835806462257, available: true, optionValue: 'M' },
      { id: 56835806429489, available: true, optionValue: 'L' },
      { id: 56835806495025, available: true, optionValue: 'XL' },
      { id: 56835806495026, available: true, optionValue: 'XXL' },
    ],
  },
  'round-neck-set': {
    id: 'round-neck-set',
    name: 'Highlight Round-Neck & Trouser',
    vendorLine: 'Highlight Stitches · Ready-to-Wear',
    category: 'T-shirt & Trouser',
    craftNote: 'Combed 300gsm Lagos jersey round-neck paired with structured tapered trousers.',
    priceNgn: 55000,
    priceUsd: 65,
    optionLegend: 'Size',
    sizes: ['S', 'M', 'L', 'XL'],
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-tshirt.webp',
    width: 400,
    height: 563,
    mobileWidth: 160,
    mobileHeight: 225,
    variants: [
      { id: 56835911582001, available: true, optionValue: 'S' },
      { id: 56835911647537, available: true, optionValue: 'M' },
      { id: 56835911614769, available: true, optionValue: 'L' },
      { id: 56835911680305, available: true, optionValue: 'XL' },
    ],
  },
  'eko-runner': {
    id: 'eko-runner',
    name: 'Eko Low-Top Runner',
    vendorLine: 'Highlight Stitches · Footwear Edit',
    category: 'Footwear',
    craftNote: 'Clean neutral suede-paneled runner curated to finish Senator and jogger sets.',
    priceNgn: 92000,
    priceUsd: 110,
    optionLegend: 'Shoe size (EU)',
    sizes: ['40', '41', '42', '43', '44', '45', '46'],
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-tatum-5-orbit-copy.webp',
    width: 400,
    height: 400,
    mobileWidth: 160,
    mobileHeight: 160,
    variants: [
      { id: 57015167025457, available: true, optionValue: '40' },
      { id: 57015167058225, available: true, optionValue: '41' },
      { id: 57015167090993, available: true, optionValue: '42' },
      { id: 57015167123761, available: true, optionValue: '43' },
      { id: 57015167156529, available: true, optionValue: '44' },
      { id: 57015167189297, available: true, optionValue: '45' },
      { id: 57015167222065, available: true, optionValue: '46' },
    ],
  },
  'studio-jogger-hoodie': {
    id: 'studio-jogger-hoodie',
    name: 'Atelier Heavy Jogger Set',
    vendorLine: 'Highlight Stitches · Lounge & Street',
    category: 'Jogger',
    craftNote: 'Double-stitched obsidian fleece top & tailored jogger trouser with cuffed ankle.',
    priceNgn: 78000,
    priceUsd: 88,
    optionLegend: 'Size',
    sizes: ['S', 'M', 'L', 'XL'],
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-hoodie-black.webp',
    width: 400,
    height: 536,
    mobileWidth: 160,
    mobileHeight: 214,
    variants: [
      { id: 56836251681073, available: true, optionValue: 'S' },
      { id: 56836251746609, available: true, optionValue: 'M' },
      { id: 56836251713841, available: true, optionValue: 'L' },
      { id: 56836251779377, available: true, optionValue: 'XL' },
    ],
  },
  'orbit-court': {
    id: 'orbit-court',
    name: 'Victoria Court Leather',
    vendorLine: 'Highlight Stitches · Footwear Edit',
    category: 'Footwear',
    craftNote: 'Tumbled ivory leather low-top suited to contemporary Ankara and polo ensembles.',
    priceNgn: 95000,
    priceUsd: 112,
    optionLegend: 'Shoe size (EU)',
    sizes: ['40', '41', '42', '43', '44', '45', '46'],
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-tatum-5-orbit.webp',
    width: 400,
    height: 400,
    mobileWidth: 160,
    mobileHeight: 160,
    variants: [
      { id: 57015166730545, available: true, optionValue: '40' },
      { id: 57015166763313, available: true, optionValue: '41' },
      { id: 57015166796081, available: true, optionValue: '42' },
      { id: 57015166828849, available: true, optionValue: '43' },
      { id: 57015166861617, available: true, optionValue: '44' },
      { id: 57015166894385, available: true, optionValue: '45' },
      { id: 57015166927153, available: true, optionValue: '46' },
    ],
  },
  'bespoke-polo-knit': {
    id: 'bespoke-polo-knit',
    name: 'Crest Tailored Polo & Vest',
    vendorLine: 'Highlight Stitches · Bespoke Casual',
    category: 'Polo & Vest',
    craftNote: 'Structured emerald-knit polo layered with tailored vest stitching and gold crest finish.',
    priceNgn: 68000,
    priceUsd: 78,
    optionLegend: 'Size',
    sizes: ['S', 'M', 'L', 'XL'],
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-sweatshirt-plus.webp',
    width: 400,
    height: 610,
    mobileWidth: 160,
    mobileHeight: 244,
    variants: [
      { id: 56836143743281, available: true, optionValue: 'S' },
      { id: 56836143808817, available: true, optionValue: 'M' },
      { id: 56836143776049, available: true, optionValue: 'L' },
      { id: 56836143841585, available: true, optionValue: 'XL' },
    ],
  },
  'tailored-lab-coat': {
    id: 'tailored-lab-coat',
    name: 'Clinical Tailored Lab-Coat',
    vendorLine: 'Highlight Stitches · Professional Line',
    category: 'Lab-Coat & Uniform',
    craftNote: 'Crisp heavyweight cotton-twill lab-coat & studio overshirt cut with reinforced seams.',
    priceNgn: 48000,
    priceUsd: 55,
    optionLegend: 'Size',
    sizes: ['S', 'M', 'L', 'XL'],
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-hoodie.webp',
    width: 400,
    height: 555,
    mobileWidth: 160,
    mobileHeight: 222,
    variants: [
      { id: 56836002185521, available: true, optionValue: 'S' },
      { id: 56836002251057, available: true, optionValue: 'M' },
      { id: 56836002218289, available: true, optionValue: 'L' },
      { id: 56836002283825, available: true, optionValue: 'XL' },
    ],
  },
  'mainland-obsidian': {
    id: 'mainland-obsidian',
    name: 'Mainland Obsidian Low',
    vendorLine: 'Highlight Stitches · Footwear Edit',
    category: 'Footwear',
    craftNote: 'Full-grain noir leather low-top with crisp chalk midsole for bespoke suiting.',
    priceNgn: 92000,
    priceUsd: 110,
    optionLegend: 'Shoe size (EU)',
    sizes: ['40', '41', '42', '43', '44', '45', '46'],
    image: 'https://reel-ref-try-the-look.vercel.app/assets/source-air-jordan-12-retro-copy.webp',
    width: 400,
    height: 400,
    mobileWidth: 160,
    mobileHeight: 160,
    variants: [
      { id: 57015176364337, available: true, optionValue: '40' },
      { id: 57015176397105, available: true, optionValue: '41' },
      { id: 57015176429873, available: true, optionValue: '42' },
      { id: 57015176462641, available: true, optionValue: '43' },
      { id: 57015176495409, available: true, optionValue: '44' },
      { id: 57015176528177, available: true, optionValue: '45' },
      { id: 57015176560945, available: true, optionValue: '46' },
    ],
  },
};

export const RUNWAY_LOOKS: RunwayLook[] = [
  {
    index: 0,
    key: 'bndthK',
    name: 'The Senator & Knit Edit',
    district: 'Victoria Island, Lagos',
    description: 'Signature Highlight Stitches structured knit & bespoke kaftan layering paired with wide indigo denim.',
    modelSrc640: 'https://reel-ref-try-the-look.vercel.app/assets/model-1-640.webp',
    modelSrc1080: 'https://reel-ref-try-the-look.vercel.app/assets/original-look-1.webp',
    items: [
      { cardNumber: 1, productId: 'senator-kaftan-rose', tag: 'Signature' },
      { cardNumber: 2, productId: 'round-neck-set' },
      { cardNumber: 3, productId: 'eko-runner' },
    ],
    pins: [
      { number: 1, productId: 'senator-kaftan-rose', leftPct: 48, topPct: 28 },
      { number: 2, productId: 'round-neck-set', leftPct: 49, topPct: 52 },
      { number: 3, productId: 'eko-runner', leftPct: 46, topPct: 92 },
    ],
  },
  {
    index: 1,
    key: 'XckgG6',
    name: 'Lagos Round-Neck & Jogger',
    district: 'Lekki Phase 1, Lagos',
    description: 'Relaxed heavyweight round-neck tee styled with wide tailored trousers and court leather sneakers.',
    modelSrc640: 'https://reel-ref-try-the-look.vercel.app/assets/model-5-640.webp',
    modelSrc1080: 'https://reel-ref-try-the-look.vercel.app/assets/original-look-5.webp',
    items: [
      { cardNumber: 1, productId: 'round-neck-set' },
      { cardNumber: 2, productId: 'studio-jogger-hoodie', tag: 'New' },
      { cardNumber: 3, productId: 'orbit-court' },
    ],
    pins: [
      { number: 1, productId: 'round-neck-set', leftPct: 49, topPct: 28 },
      { number: 2, productId: 'studio-jogger-hoodie', leftPct: 48, topPct: 56 },
      { number: 3, productId: 'orbit-court', leftPct: 46, topPct: 90 },
    ],
  },
  {
    index: 2,
    key: 'rLfAhC',
    name: 'Bespoke Polo & Vest',
    district: 'Ikoyi, Lagos',
    description: 'Rich earth-toned knit polo layered with clean tailored trousers for Lagos gallery evenings.',
    modelSrc640: 'https://reel-ref-try-the-look.vercel.app/assets/model-4-640.webp',
    modelSrc1080: 'https://reel-ref-try-the-look.vercel.app/assets/original-look-4.webp',
    items: [
      { cardNumber: 1, productId: 'bespoke-polo-knit', tag: 'Bespoke' },
      { cardNumber: 2, productId: 'round-neck-set' },
      { cardNumber: 3, productId: 'orbit-court' },
    ],
    pins: [
      { number: 1, productId: 'bespoke-polo-knit', leftPct: 50, topPct: 28 },
      { number: 2, productId: 'round-neck-set', leftPct: 48, topPct: 56 },
      { number: 3, productId: 'orbit-court', leftPct: 46, topPct: 90 },
    ],
  },
  {
    index: 3,
    key: 'FKg67q',
    name: 'T-Shirt & Trouser Edit',
    district: 'Yaba, Lagos',
    description: 'Sharp monochrome jersey layered with relaxed denim and low-profile street runners.',
    modelSrc640: 'https://reel-ref-try-the-look.vercel.app/assets/model-6-640.webp',
    modelSrc1080: 'https://reel-ref-try-the-look.vercel.app/assets/original-look-6.webp',
    items: [
      { cardNumber: 1, productId: 'studio-jogger-hoodie' },
      { cardNumber: 2, productId: 'round-neck-set' },
      { cardNumber: 3, productId: 'eko-runner' },
    ],
    pins: [
      { number: 1, productId: 'studio-jogger-hoodie', leftPct: 50, topPct: 28 },
      { number: 2, productId: 'round-neck-set', leftPct: 48, topPct: 56 },
      { number: 3, productId: 'eko-runner', leftPct: 45, topPct: 90 },
    ],
  },
  {
    index: 4,
    key: '8KREEE',
    name: 'Senator Tailored Layer',
    district: 'Surulere, Lagos',
    description: 'Deep wine-toned knit over crisp white inner round-neck and tailored grey trousers.',
    modelSrc640: 'https://reel-ref-try-the-look.vercel.app/assets/model-3-640.webp',
    modelSrc1080: 'https://reel-ref-try-the-look.vercel.app/assets/original-look-3.webp',
    items: [
      { cardNumber: 1, productId: 'senator-kaftan-rose' },
      { cardNumber: 2, productId: 'round-neck-set' },
      { cardNumber: 3, productId: 'orbit-court' },
    ],
    pins: [
      { number: 1, productId: 'senator-kaftan-rose', leftPct: 49, topPct: 28 },
      { number: 2, productId: 'round-neck-set', leftPct: 48, topPct: 56 },
      { number: 3, productId: 'orbit-court', leftPct: 46, topPct: 90 },
    ],
  },
  {
    index: 5,
    key: 'N3bfm9',
    name: 'Atelier Lab & Workwear',
    district: 'Mainland, Lagos',
    description: 'Precision-cut workwear & tailored overshirt styled with relaxed trousers and obsidian lows.',
    modelSrc640: 'https://reel-ref-try-the-look.vercel.app/assets/model-2-640.webp',
    modelSrc1080: 'https://reel-ref-try-the-look.vercel.app/assets/original-look-2.webp',
    items: [
      { cardNumber: 1, productId: 'tailored-lab-coat' },
      { cardNumber: 2, productId: 'round-neck-set' },
      { cardNumber: 3, productId: 'mainland-obsidian' },
    ],
    pins: [
      { number: 1, productId: 'tailored-lab-coat', leftPct: 50, topPct: 28 },
      { number: 2, productId: 'round-neck-set', leftPct: 48, topPct: 56 },
      { number: 3, productId: 'mainland-obsidian', leftPct: 45, topPct: 90 },
    ],
  },
];

export function formatMoney(amountNgn: number, amountUsd: number, currency: CurrencyCode): string {
  if (currency === 'NGN') {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(amountNgn);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountUsd);
}

export function getLookTotals(look: RunwayLook) {
  const fullNgn = look.items.reduce((sum, item) => sum + PRODUCTS[item.productId].priceNgn, 0);
  const fullUsd = look.items.reduce((sum, item) => sum + PRODUCTS[item.productId].priceUsd, 0);
  return {
    fullNgn,
    fullUsd,
    bundleNgn: Math.round(fullNgn * 0.9),
    bundleUsd: Math.round(fullUsd * 0.9 * 100) / 100,
  };
}
