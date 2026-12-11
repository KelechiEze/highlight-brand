import React, { useEffect, useRef, useState } from 'react';
import { BagEntry, CurrencyCode, PRODUCTS, formatMoney } from '../data/highlightStitches';

interface StylingBagDialogProps {
  open: boolean;
  entries: BagEntry[];
  currency: CurrencyCode;
  onClose: () => void;
  onRemove: (variantId: number) => void;
  onUpdateQty: (variantId: number, delta: number) => void;
  onToast: (message: string) => void;
}

type FulfillmentMethod = 'lekki-pickup' | 'lagos-courier' | 'dhl-global';

export const StylingBagDialog: React.FC<StylingBagDialogProps> = ({
  open,
  entries,
  currency,
  onClose,
  onRemove,
  onUpdateQty,
  onToast,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('lekki-pickup');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const subtotalNgn = entries.reduce(
    (sum, item) => sum + (PRODUCTS[item.productId]?.priceNgn ?? 0) * item.quantity,
    0
  );
  const subtotalUsd = entries.reduce(
    (sum, item) => sum + (PRODUCTS[item.productId]?.priceUsd ?? 0) * item.quantity,
    0
  );

  const fulfillmentLabels: Record<FulfillmentMethod, string> = {
    'lekki-pickup': 'Lagos Studio Pickup (Complimentary)',
    'lagos-courier': 'Lagos Dispatch Courier (24h)',
    'dhl-global': 'Nationwide Nigeria & International Dispatch',
  };

  const buildShortlistText = () => {
    const lines = [
      'HIGHLIGHT STITCHES & GENERAL MERCHANDISE — STYLING SHORTLIST',
      `Fulfillment: ${fulfillmentLabels[fulfillment]}`,
      `Reference Subtotal: ${formatMoney(subtotalNgn, subtotalUsd, currency)}`,
      '',
    ];
    entries.forEach((entry) => {
      const product = PRODUCTS[entry.productId];
      if (!product) return;
      lines.push(
        `${product.name} · Size ${entry.size} · Qty ${entry.quantity} · ${formatMoney(
          product.priceNgn * entry.quantity,
          product.priceUsd * entry.quantity,
          currency
        )}`
      );
    });
    lines.push('');
    lines.push('Lagos Direct: 0817 266 1636 / 0813 438 5718 · Email: mollaaab@gmail.com');
    return lines.join('\n');
  };

  const handleDownloadShortlist = () => {
    if (entries.length === 0) return;
    const blob = new Blob([buildShortlistText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'highlight-stitches-shortlist.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onToast('Shortlist downloaded');
  };

  const handleCopySummary = async () => {
    if (entries.length === 0) return;
    try {
      await navigator.clipboard.writeText(buildShortlistText());
      onToast('Styling shortlist copied for Lagos concierge');
    } catch {
      onToast('Could not copy shortlist');
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="bag-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="flex items-start justify-between gap-5 pb-4 border-b border-[#e4e4e4]">
        <div>
          <h2 className="text-[26px] font-medium leading-tight m-0" style={{ fontFamily: 'var(--rw-hf)' }}>
            Your styling bag
          </h2>
          <p className="text-xs text-[#66625c] mt-1.5 mb-0 leading-relaxed">
            Curated pieces from the Highlight Stitches Lagos runway. Select pickup or dispatch and export your fitting shortlist.
          </p>
        </div>
        <button
          id="close-bag"
          type="button"
          aria-label="Close styling bag"
          onClick={onClose}
          className="w-11 h-11 flex items-center justify-center text-2xl leading-none bg-transparent border-0 cursor-pointer shrink-0 hover:opacity-65 transition-opacity"
        >
          ×
        </button>
      </div>

      <div id="bag-items" className="py-2">
        {entries.length === 0 ? (
          <p className="text-xs text-[#66625c] py-8 text-center">
            Your styling bag is empty. Select a size beside any piece on the runway to save it here.
          </p>
        ) : (
          entries.map((entry) => {
            const product = PRODUCTS[entry.productId];
            if (!product) return null;
            return (
              <div
                key={entry.variantId}
                className="grid grid-cols-[60px_1fr_auto] gap-4 items-center py-4 border-b border-[#e4e4e4]"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-[60px] h-[78px] object-contain bg-[#f8f7f5]"
                />
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-[0.1em] text-[#66625c] mb-0.5">
                    {product.category}
                  </div>
                  <h3 className="text-sm font-medium m-0 mb-1.5 text-[#151413]">{product.name}</h3>
                  <p className="text-xs text-[#66625c] m-0 tabular-nums">
                    Size {entry.size} · {formatMoney(product.priceNgn * entry.quantity, product.priceUsd * entry.quantity, currency)}
                  </p>
                  <div className="flex items-center gap-3 mt-2.5">
                    <div className="inline-flex items-center border border-[#d4d0c8]">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${product.name}`}
                        onClick={() => onUpdateQty(entry.variantId, -1)}
                        className="w-7 h-7 flex items-center justify-center text-xs bg-transparent border-0 cursor-pointer hover:bg-[#f4f3f0]"
                      >
                        −
                      </button>
                      <span className="px-2.5 text-xs tabular-nums">{entry.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${product.name}`}
                        onClick={() => onUpdateQty(entry.variantId, 1)}
                        className="w-7 h-7 flex items-center justify-center text-xs bg-transparent border-0 cursor-pointer hover:bg-[#f4f3f0]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${product.name}`}
                  onClick={() => onRemove(entry.variantId)}
                  className="w-10 h-10 flex items-center justify-center text-lg text-[#66625c] hover:text-[#151413] bg-transparent border-0 cursor-pointer"
                >
                  ×
                </button>
              </div>
            );
          })
        )}
      </div>

      {entries.length > 0 && (
        <div className="pt-4 pb-3 border-b border-[#e4e4e4]">
          <div className="text-[11px] uppercase tracking-[0.12em] text-[#66625c] mb-2">
            Lagos Studio Fulfillment
          </div>
          <div className="flex flex-col gap-1.5">
            {(['lekki-pickup', 'lagos-courier', 'dhl-global'] as FulfillmentMethod[]).map((method) => (
              <label
                key={method}
                className="flex items-center gap-2.5 text-xs py-1 cursor-pointer text-[#151413]"
              >
                <input
                  type="radio"
                  name="fulfillment-method"
                  checked={fulfillment === method}
                  onChange={() => setFulfillment(method)}
                  className="accent-[#151413]"
                />
                <span>{fulfillmentLabels[method]}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div id="bag-total" className="flex items-center justify-between py-4 text-sm font-medium tabular-nums">
        <span className="text-[#66625c]">Reference subtotal</span>
        <span className="text-base font-semibold">
          {formatMoney(subtotalNgn, subtotalUsd, currency)}
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        <button
          id="export-bag"
          type="button"
          disabled={entries.length === 0}
          onClick={handleDownloadShortlist}
          className="w-full py-3.5 px-5 bg-[#151413] text-white text-xs font-medium tracking-wide border-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
        >
          Download styling shortlist (.txt)
        </button>
        <button
          type="button"
          disabled={entries.length === 0}
          onClick={handleCopySummary}
          className="w-full py-3 px-5 bg-transparent text-[#151413] text-xs font-medium tracking-wide border border-[#151413] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f6f5f2] transition-colors"
        >
          Copy summary for Lagos Atelier concierge
        </button>
      </div>
    </dialog>
  );
};
