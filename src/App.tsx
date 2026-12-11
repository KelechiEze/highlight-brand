import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AtelierSection } from './components/AtelierSection';
import { RunwayHero } from './components/RunwayHero';
import { StylingBagDialog } from './components/StylingBagDialog';
import { BagEntry, CurrencyCode, PRODUCTS } from './data/highlightStitches';

const BAG_STORAGE_KEY = 'highlight-stitches-bag-v1';

function loadBagFromStorage(): BagEntry[] {
  try {
    const raw = localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is BagEntry =>
          typeof item?.variantId === 'number' &&
          Number.isSafeInteger(item.variantId) &&
          typeof item?.productId === 'string' &&
          Boolean(PRODUCTS[item.productId]) &&
          typeof item?.size === 'string' &&
          typeof item?.quantity === 'number' &&
          item.quantity >= 1 &&
          item.quantity <= 20
      )
      .slice(0, 50);
  } catch {
    return [];
  }
}

function saveBagToStorage(entries: BagEntry[]) {
  try {
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage quota errors
  }
}

export default function App() {
  const [bagEntries, setBagEntries] = useState<BagEntry[]>(() => loadBagFromStorage());
  const [bagOpen, setBagOpen] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [toastMessage, setToastMessage] = useState<string>('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2500);
  }, []);

  useEffect(() => {
    saveBagToStorage(bagEntries);
  }, [bagEntries]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleAddItems = useCallback(
    async (items: Array<{ productId: string; variantId: number; size: string }>) => {
      await new Promise((resolve) => window.setTimeout(resolve, 260));
      setBagEntries((prev) => {
        const next = [...prev];
        items.forEach((incoming) => {
          const existingIdx = next.findIndex((e) => e.variantId === incoming.variantId);
          if (existingIdx >= 0) {
            next[existingIdx] = {
              ...next[existingIdx],
              quantity: Math.min(20, next[existingIdx].quantity + 1),
            };
          } else {
            next.push({
              variantId: incoming.variantId,
              productId: incoming.productId,
              size: incoming.size,
              quantity: 1,
            });
          }
        });
        return next;
      });
      showToast(
        items.length > 1
          ? 'Full Highlight Stitches look saved to your styling bag'
          : 'Piece saved to your styling bag'
      );
    },
    [showToast]
  );

  const handleQuickAddProduct = useCallback(
    (productId: string) => {
      const product = PRODUCTS[productId];
      if (!product) return;
      const firstVariant = product.variants[0];
      void handleAddItems([
        {
          productId: product.id,
          variantId: firstVariant.id,
          size: firstVariant.optionValue,
        },
      ]);
    },
    [handleAddItems]
  );

  const handleRemoveEntry = useCallback((variantId: number) => {
    setBagEntries((prev) => prev.filter((item) => item.variantId !== variantId));
  }, []);

  const handleUpdateQty = useCallback((variantId: number, delta: number) => {
    setBagEntries((prev) =>
      prev
        .map((item) =>
          item.variantId === variantId
            ? { ...item, quantity: Math.min(20, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity >= 1)
    );
  }, []);

  const totalCount = bagEntries.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <header className="site-header shopify-section-group-header-group">
        <a href="#top" className="brand" aria-label="Highlight Stitches home">
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="16" cy="17" r="12.5" stroke="#B8892B" strokeWidth="1.25" />
            <path
              d="M11 6.5L13.5 3.5L16 5.5L18.5 3.5L21 6.5H11Z"
              fill="#D4AF37"
              stroke="#9A701E"
              strokeWidth="0.9"
            />
            <path
              d="M9.5 21.5H22.5M11.5 21.5V16.5C11.5 14.5 13 13.5 15 13.5H20.5V18.5H17.5V16.5H14.5V21.5"
              stroke="#1A1512"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className="text-[14px] font-semibold tracking-[0.14em] uppercase text-[#1A1512]"
            style={{ whiteSpace: 'nowrap' }}
          >
            Highlight Stitches
          </span>
        </a>

        <nav aria-label="Main navigation">
          <a href="#top">Home</a>
          <a href="#atelier">Atelier</a>
          <a href="#collections">Collections</a>
          <a href="#Runway-highlight-stitches" aria-current="page">
            Runway
          </a>
        </nav>

        <button
          id="open-bag"
          type="button"
          className="bag-trigger"
          aria-label="Open styling bag"
          onClick={() => setBagOpen(true)}
        >
          <svg
            width="22"
            height="24"
            viewBox="0 0 24 26"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          >
            <path d="M4 8h16l1 16H3L4 8zM8 8V6a4 4 0 0 1 8 0v2" />
          </svg>
          <span data-cart-count className="text-[11px] font-medium tabular-nums">
            {totalCount}
          </span>
        </button>
      </header>

      <main id="top">
        <RunwayHero
          currency={currency}
          onCurrencyChange={setCurrency}
          onAddItems={handleAddItems}
        />
        <AtelierSection currency={currency} onQuickAdd={handleQuickAddProduct} />
      </main>

      <StylingBagDialog
        open={bagOpen}
        entries={bagEntries}
        currency={currency}
        onClose={() => setBagOpen(false)}
        onRemove={handleRemoveEntry}
        onUpdateQty={handleUpdateQty}
        onToast={showToast}
      />

      <div
        id="bag-status"
        role="status"
        aria-live="polite"
        className={toastVisible ? 'is-on' : ''}
      >
        {toastMessage}
      </div>
    </>
  );
}
