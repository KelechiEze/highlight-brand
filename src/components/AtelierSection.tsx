import React, { useState } from 'react';
import { BRAND_CONTACT, CurrencyCode, PRODUCTS, formatMoney } from '../data/highlightStitches';

interface AtelierSectionProps {
  currency: CurrencyCode;
  onQuickAdd: (productId: string) => void;
}

const ATELIER_PILLARS = [
  {
    index: '01.',
    title: 'Senator Kaftans & Bespoke Suiting',
    detail:
      'Precision-cut Nigerian Senator kaftans with contrast piping, double-breasted safari sets, and bespoke 3-piece tuxedos finished with gold-standard stitchwork.',
  },
  {
    index: '02.',
    title: 'Everyday Ready-to-Wear & Street Sets',
    detail:
      'Structured T-shirt & Trouser pairings, tailored polos, heavyweight round-neck tees, joggers, vests, and vibrant Ankara shirt dresses crafted for Lagos pace.',
  },
  {
    index: '03.',
    title: 'Lab-Coats, Uniforms & Nationwide Delivery',
    detail:
      'Technically skilled tailoring extending to crisp clinical lab-coats and corporate uniforms—delivered nationwide across Nigeria with bespoke sizing support.',
  },
];

const SPECIALTY_LINES = [
  'Senator Kaftan',
  'T-shirt & Trouser',
  'Tailored Polo',
  'Round Neck',
  'Jogger & Vest',
  'Lab-Coat & Uniform',
  'Ankara Dresses',
  '3-Piece Tuxedo',
];

export const AtelierSection: React.FC<AtelierSectionProps> = ({ currency, onQuickAdd }) => {
  const [fittingSubmitted, setFittingSubmitted] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [garmentType, setGarmentType] = useState('Senator Kaftan');

  const signaturePieces = Object.values(PRODUCTS).slice(0, 6);

  const handleFittingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientContact.trim()) return;
    setFittingSubmitted(true);
  };

  return (
    <div className="bg-white text-[#1A1512]">
      {/* Dark Espresso & Gold Brand Crest Strip (matches Highlight Stitches cover aesthetic) */}
      <section
        id="atelier"
        className="bg-[#1A1512] text-[#FAF8F4] border-b border-[#2E251E]"
      >
        <div className="max-w-[1320px] mx-auto px-6 md:px-14 py-20 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#D4AF37] mb-4 font-semibold">
                {BRAND_CONTACT.fullName}
              </p>
              <h2
                className="text-4xl md:text-5xl font-medium leading-[1.02] tracking-[-0.02em] m-0 text-white"
                style={{ fontFamily: 'var(--rw-hf)', textWrap: 'balance' }}
              >
                Tailored precision in every stitch.
              </h2>
              <p className="text-sm leading-relaxed text-[#CFC6B8] mt-6 max-w-md">
                A dynamic collective of technically skilled fashion professionals in Lagos—combining crisp Senator tailoring, Ankara craftsmanship, everyday streetwear sets, and functional workwear.
              </p>

              <div className="mt-8 pt-6 border-t border-[#322820] text-xs text-[#CFC6B8] flex flex-wrap gap-x-4 gap-y-2">
                {SPECIALTY_LINES.map((line, i) => (
                  <span key={line}>
                    <span className="text-[#FAF8F4]">{line}</span>
                    {i < SPECIALTY_LINES.length - 1 && (
                      <span className="ml-4 text-[#D4AF37]" aria-hidden="true">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-6 mt-10 pt-8 border-t border-[#322820]">
                <div>
                  <div className="text-2xl font-medium tabular-nums text-[#D4AF37]" style={{ fontFamily: 'var(--rw-hf)' }}>
                    08+
                  </div>
                  <div className="text-[11px] text-[#CFC6B8] mt-1">Garment Disciplines</div>
                </div>
                <div>
                  <div className="text-2xl font-medium tabular-nums text-[#D4AF37]" style={{ fontFamily: 'var(--rw-hf)' }}>
                    36
                  </div>
                  <div className="text-[11px] text-[#CFC6B8] mt-1">States Nationwide</div>
                </div>
                <div>
                  <div className="text-2xl font-medium tabular-nums text-[#D4AF37]" style={{ fontFamily: 'var(--rw-hf)' }}>
                    100%
                  </div>
                  <div className="text-[11px] text-[#CFC6B8] mt-1">Bespoke Fit Check</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#322820] border-t border-b border-[#322820]">
              {ATELIER_PILLARS.map((pillar) => (
                <div key={pillar.index} className="py-8 grid grid-cols-1 sm:grid-cols-[72px_1fr] gap-4 items-baseline">
                  <span className="text-xs font-semibold tracking-[0.14em] text-[#D4AF37] tabular-nums">
                    {pillar.index}
                  </span>
                  <div>
                    <h3 className="text-lg font-medium m-0 mb-2 text-white">{pillar.title}</h3>
                    <p className="text-sm leading-relaxed text-[#CFC6B8] m-0 max-w-xl">{pillar.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Signature Archive Grid */}
      <section id="collections" className="max-w-[1320px] mx-auto px-6 md:px-14 py-20 md:py-24 border-b border-[#E8E1D5]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#9A701E] mb-3 font-semibold">
              Signature Catalog · Ready & Bespoke
            </p>
            <h2
              className="text-3xl md:text-4xl font-medium tracking-[-0.02em] m-0"
              style={{ fontFamily: 'var(--rw-hf)' }}
            >
              Highlight Stitches Lineup
            </h2>
          </div>
          <p className="text-xs text-[#6C6257] m-0 max-w-xs leading-relaxed">
            Senator kaftans, T-shirt & trouser combos, polos, joggers, vests, and lab-coats—ready for nationwide dispatch.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {signaturePieces.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col border-b border-[#E8E1D5] pb-6 transition-transform duration-300 hover:-translate-y-0.5"
            >
              <div className="relative aspect-[4/5] bg-[#FAF8F4] overflow-hidden mb-4 border border-[#EFEAE0]">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain p-6 transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-[0.12em] text-[#9A701E] font-medium">
                    {item.category} · {item.sizes[0]}–{item.sizes[item.sizes.length - 1]}
                  </div>
                  <h3 className="text-base font-medium text-[#1A1512] mt-1 mb-1">{item.name}</h3>
                  <p className="text-xs text-[#6C6257] m-0 leading-relaxed">{item.craftNote}</p>
                </div>
                <div className="text-sm font-semibold tabular-nums shrink-0 text-[#1A1512]">
                  {formatMoney(item.priceNgn, item.priceUsd, currency)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onQuickAdd(item.id)}
                className="mt-5 py-2.5 px-4 border border-[#1A1512] bg-transparent text-[#1A1512] text-xs font-medium hover:bg-[#1A1512] hover:text-white transition-colors cursor-pointer self-start whitespace-nowrap"
              >
                Add to styling bag
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Section 4: Direct Lagos Order & Bespoke Measurement + Footer */}
      <section className="max-w-[1320px] mx-auto px-6 md:px-14 py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-16 border-b border-[#E8E1D5]">
          <div className="lg:col-span-6">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#9A701E] mb-3 font-semibold">
              Lagos Direct · Nationwide Delivery
            </p>
            <h2
              className="text-3xl font-medium tracking-[-0.02em] m-0"
              style={{ fontFamily: 'var(--rw-hf)', textWrap: 'balance' }}
            >
              Book a bespoke measurement or custom garment order.
            </h2>
            <div className="text-xs text-[#6C6257] mt-4 space-y-1.5 leading-relaxed">
              <div>
                Direct Line / WhatsApp:{' '}
                <a href={BRAND_CONTACT.phoneHref} className="text-[#1A1512] font-medium underline underline-offset-4">
                  {BRAND_CONTACT.phoneDisplay}
                </a>{' '}
                · {BRAND_CONTACT.whatsappSecondary}
              </div>
              <div>
                Email:{' '}
                <a href={`mailto:${BRAND_CONTACT.email}`} className="text-[#1A1512] font-medium underline underline-offset-4">
                  {BRAND_CONTACT.email}
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            {fittingSubmitted ? (
              <div className="p-6 border border-[#C89B3C] bg-[#FAF8F4]">
                <p className="text-sm font-medium m-0">
                  Order inquiry logged for {clientName} — {garmentType}.
                </p>
                <p className="text-xs text-[#6C6257] mt-2 mb-4">
                  Highlight Stitches will reach out on {clientContact} to confirm fabric shade, measurements, and nationwide delivery.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFittingSubmitted(false);
                    setClientName('');
                    setClientContact('');
                  }}
                  className="text-xs underline underline-offset-4 bg-transparent border-0 p-0 cursor-pointer"
                >
                  Submit another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleFittingSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Your full name"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="px-4 py-3 border border-[#D4CBB9] text-xs bg-white focus:outline-none focus:border-[#B8892B]"
                />
                <input
                  type="text"
                  required
                  placeholder="Phone / WhatsApp number"
                  value={clientContact}
                  onChange={(e) => setClientContact(e.target.value)}
                  className="px-4 py-3 border border-[#D4CBB9] text-xs bg-white focus:outline-none focus:border-[#B8892B]"
                />
                <select
                  value={garmentType}
                  onChange={(e) => setGarmentType(e.target.value)}
                  aria-label="Select garment category"
                  className="px-4 py-3 border border-[#D4CBB9] text-xs bg-white focus:outline-none focus:border-[#B8892B]"
                >
                  <option value="Senator Kaftan">Senator Kaftan</option>
                  <option value="T-shirt & Trouser Set">T-shirt & Trouser Set</option>
                  <option value="Polo / Round Neck / Jogger">Polo / Round Neck / Jogger</option>
                  <option value="Ankara Ready-to-Wear">Ankara Ready-to-Wear</option>
                  <option value="Bespoke Tuxedo / Suit">Bespoke Tuxedo / Suit</option>
                  <option value="Lab-Coat / Corporate Uniform">Lab-Coat / Corporate Uniform</option>
                </select>
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#1A1512] text-white text-xs font-medium tracking-wide border-0 cursor-pointer hover:bg-[#2E251E] transition-colors whitespace-nowrap"
                >
                  Request bespoke stitch
                </button>
              </form>
            )}
          </div>
        </div>

        <footer className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6C6257]">
          <div>{BRAND_CONTACT.fullName} · {BRAND_CONTACT.location}</div>
          <div className="flex items-center gap-6">
            <a href="#Runway-highlight-stitches" className="hover:text-[#1A1512] transition-colors">
              Runway
            </a>
            <a href="#atelier" className="hover:text-[#1A1512] transition-colors">
              Atelier
            </a>
            <a href="#collections" className="hover:text-[#1A1512] transition-colors">
              Lineup
            </a>
            <a href={BRAND_CONTACT.phoneHref} className="hover:text-[#1A1512] transition-colors">
              {BRAND_CONTACT.phoneDisplay}
            </a>
          </div>
        </footer>
      </section>
    </div>
  );
};
