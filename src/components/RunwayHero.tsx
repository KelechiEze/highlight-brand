import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BagEntry,
  CurrencyCode,
  PRODUCTS,
  RUNWAY_LOOKS,
  formatMoney,
  getLookTotals,
} from '../data/highlightStitches';

interface RunwayHeroProps {
  currency: CurrencyCode;
  onCurrencyChange: (next: CurrencyCode) => void;
  onAddItems: (entries: Array<{ productId: string; variantId: number; size: string }>) => Promise<void>;
  onSelectAtelierLook?: (lookName: string) => void;
}

interface ClassicBodyState {
  x: number;
  v: number;
  g: number;
  goal: number;
  from: number;
  trip: boolean;
}

const TOTAL_LOOKS = RUNWAY_LOOKS.length; // 6
const BODY_COUNT = TOTAL_LOOKS * Math.ceil(8 / TOTAL_LOOKS); // 12
const SPRING_K = 95;
const SPRING_C = 2 * Math.sqrt(SPRING_K); // ~19.49

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function wrapAngle(rad: number): number {
  let a = rad % (2 * Math.PI);
  if (a <= -Math.PI) a += 2 * Math.PI;
  if (a > Math.PI) a -= 2 * Math.PI;
  return a;
}

function wrapN(n: number): number {
  return ((n % BODY_COUNT) + BODY_COUNT) % BODY_COUNT;
}

function modLook(n: number): number {
  return ((n % TOTAL_LOOKS) + TOTAL_LOOKS) % TOTAL_LOOKS;
}

export const RunwayHero: React.FC<RunwayHeroProps> = ({
  currency,
  onCurrencyChange,
  onAddItems,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bodyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cursorRef = useRef<HTMLSpanElement | null>(null);
  const tickRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelListRef = useRef<HTMLUListElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const lbModelRef = useRef<HTMLDivElement | null>(null);
  const lbCloseRef = useRef<HTMLButtonElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [still, setStill] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [draggingUi, setDraggingUi] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);
  const [panelAnimKey, setPanelAnimKey] = useState(0);
  const [hotPin, setHotPin] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [supportsFineCursor, setSupportsFineCursor] = useState(false);
  const [decodedUrls, setDecodedUrls] = useState<Record<string, boolean>>({});
  const [footOffsets, setFootOffsets] = useState<Record<number, number>>({});

  // Per-card state: key = `${lookIndex}-${cardNumber}`
  const [openPickers, setOpenPickers] = useState<Record<string, boolean>>({});
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [touchedCards, setTouchedCards] = useState<Record<string, boolean>>({});
  const [loadingCards, setLoadingCards] = useState<Record<string, boolean>>({});
  const [addedCards, setAddedCards] = useState<Record<string, boolean>>({});
  const [bundleLoading, setBundleLoading] = useState(false);
  const [panelMessage, setPanelMessage] = useState<string>('');
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const [mobileSheetCardKey, setMobileSheetCardKey] = useState<string | null>(null);
  const [lbModelHeight, setLbModelHeight] = useState<number>(520);
  const [lbFlipStyle, setLbFlipStyle] = useState<React.CSSProperties>({});

  // Physics & animation mutable refs
  const reducedMotionRef = useRef(false);
  const isVisibleRef = useRef(true);
  const panelHoverRef = useRef(false);
  const zoomedRef = useRef(false);
  const engagedRef = useRef(false);
  const playingRef = useRef(false);
  const isMobileRef = useRef(false);
  const activeIndexRef = useRef(0);

  const physRef = useRef({
    target: 0,
    cur: -1.15,
    vel: 0,
    still: false,
    W: 900,
    H: 640,
    unit: 270,
    fs: 1.08,
    bodyWidths: new Array<number>(BODY_COUNT).fill(320),
    classic: Array.from({ length: BODY_COUNT }, (_, a) => ({
      x: a + 1.15,
      v: 0,
      g: a + 1.15,
      goal: a,
      from: a + 1.15,
      trip: false,
    })) as ClassicBodyState[],
  });

  const dragRef = useRef({
    active: false,
    started: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startTarget: 0,
    lastClickSuppressAt: 0,
    samples: [] as Array<{ x: number; time: number }>,
  });

  const cursorStateRef = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    on: false,
    view: false,
    link: false,
    rafId: 0,
  });

  const loopRafRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);
  const autoplayTimerRef = useRef<number | null>(null);
  const wheelAccRef = useRef(0);
  const wheelLockUntilRef = useRef(0);
  const storedVhRef = useRef<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  });

  const currentLook = RUNWAY_LOOKS[activeIndex];
  const lookTotals = useMemo(() => getLookTotals(currentLook), [currentLook]);

  // Sync refs
  zoomedRef.current = zoomed;
  engagedRef.current = engaged;
  playingRef.current = playing;
  isMobileRef.current = isMobile;
  activeIndexRef.current = activeIndex;

  // Determine image decode state & feet alpha probing
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reducedMotionRef.current = reduced;
    if (reduced) {
      physRef.current.cur = 0;
      physRef.current.classic.forEach((b, a) => {
        b.x = a;
        b.g = a;
        b.goal = a;
        b.from = a;
      });
    }

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    setSupportsFineCursor(fine);

    // Pre-initialize default sizes for every item in every look
    const defaults: Record<string, string> = {};
    RUNWAY_LOOKS.forEach((look) => {
      look.items.forEach((item) => {
        const key = `${look.index}-${item.cardNumber}`;
        defaults[key] = PRODUCTS[item.productId].sizes[0];
      });
    });
    setSelectedSizes(defaults);

    // Probe feet alpha on each look's 640px image
    RUNWAY_LOOKS.forEach((look) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.src = look.modelSrc640;
      img.onload = () => {
        setDecodedUrls((prev) => ({ ...prev, [look.modelSrc640]: true }));
        try {
          const w = 48;
          const h = Math.max(1, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * w));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, w, h);
          const data = ctx.getImageData(0, 0, w, h).data;
          let lastRow = h - 1;
          outer: for (let row = h - 1; row >= 0; row--) {
            for (let col = 0; col < w; col++) {
              const alpha = data[(row * w + col) * 4 + 3];
              if (alpha > 40) {
                lastRow = row;
                break outer;
              }
            }
          }
          const offset = clamp((h - 1 - lastRow) / h, 0, 0.4);
          setFootOffsets((prev) => ({ ...prev, [look.index]: offset }));
        } catch {
          // Tainted canvas silently falls back to 0 offset
        }
      };
    });
  }, []);

  // Placement primitive
  const renderAll = useCallback((isNowStill: boolean) => {
    const p = physRef.current;
    const W = p.W;
    const H = p.H;
    const mobile = isMobileRef.current;

    if (!mobile) {
      // Desktop 3D Ring mode
      const cx = 0.5 * W;
      const R = 0.62 * W;
      const P = 1.65 * W;
      const floor = H - 34;
      const horizon = 0.36 * H;
      const step = (2 * Math.PI) / BODY_COUNT;
      const fs = p.fs;

      for (let a = 0; a < BODY_COUNT; a++) {
        const el = bodyRefs.current[a];
        if (!el) continue;
        const phi = wrapAngle((a - p.cur) * step);
        const zDepth = R * (1 - Math.cos(phi));
        const persp = P / (P + zDepth);
        const sl = Math.abs(phi) / step;
        const scale = persp * (1 + (fs - 1) * clamp(1 - sl, 0, 1));
        const x = cx + R * Math.sin(phi) * persp;
        const feet = horizon + (floor - horizon) * persp;
        const bottom = H - feet;
        const blur = sl <= 1 ? 1.8 * sl : Math.min(1.8 + (sl - 1) * 2, 6.5);
        let opacity = clamp((Math.cos(phi) + 0.55) / 0.3, 0, 1);

        if (isNowStill && sl < 0.02) {
          opacity = 0;
        }

        const w = p.bodyWidths[a] || 320;
        if (x + (w * scale) / 2 < -4 || x - (w * scale) / 2 > W + 4) {
          opacity = 0;
        }

        const zIndex = Math.round(scale * 1000);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${(-bottom).toFixed(1)}px, 0) translateX(-50%) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
        el.style.pointerEvents = opacity < 0.5 ? 'none' : 'auto';
        const bRound = Math.round(blur * 10) / 10;
        el.style.filter = bRound <= 0.05 ? '' : `blur(${bRound}px)`;
      }
    } else {
      // Mobile Classic Diagonal Line mode
      const ax = 0.3;
      const ay = 22;
      const sx = 0.32;
      const sy = 22;
      const sr = 0.76;
      const ex = 0.55;
      const d = 4;

      for (let a = 0; a < BODY_COUNT; a++) {
        const el = bodyRefs.current[a];
        if (!el) continue;
        const body = p.classic[a];
        let k = body.x;
        let e = -1;

        if (body.trip) {
          const span = Math.abs(body.goal - body.from);
          const u = span > 0.001 ? Math.abs(body.x - body.from) / span : 1;
          if (body.goal > body.from) {
            if (u < 0.5) e = 2 * u * 1.4;
            else k = body.goal + 2 * (1 - u);
          } else {
            if (u < 0.5) k = body.from + 2 * u;
            else e = 2 * (1 - u) * 1.4;
          }
        } else if (k < 0) {
          e = Math.min(-k, 1.4);
        }

        let x = 0;
        let bottom = 0;
        let scale = 1;
        let opacity = 1;
        let blur = 0;
        let zIndex = 1000;

        if (e >= 0) {
          x = W * (ax - ex * e);
          bottom = ay - 22 * e;
          scale = 1 + 0.14 * e;
          opacity = Math.max(0, 1 - 1.05 * e);
          blur = 4 * Math.min(e, 1);
          zIndex = 1100;
        } else {
          x = W * (ax + sx * k);
          bottom = ay + sy * k;
          scale = Math.pow(sr, k);
          opacity = k <= d - 1 ? 1 - 0.13 * k : Math.max(0, 0.61 * (4 - k));
          blur = Math.min(0.9 * k, 3.2);
          zIndex = 1000 - Math.round(10 * k);
          if (isNowStill && Math.abs(k) < 0.03) {
            opacity = 0;
          }
        }

        const w = p.bodyWidths[a] || 220;
        if (x + (w * scale) / 2 < -4 || x - (w * scale) / 2 > W + 4) {
          opacity = 0;
        }

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${(-bottom).toFixed(1)}px, 0) translateX(-50%) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
        el.style.pointerEvents = opacity < 0.5 ? 'none' : 'auto';
        const bRound = Math.round(blur * 10) / 10;
        el.style.filter = bRound <= 0.05 ? '' : `blur(${bRound}px)`;
      }
    }
  }, []);

  const kickLoop = useCallback(() => {
    if (loopRafRef.current) return;
    lastFrameRef.current = 0;

    const step = (now: number) => {
      loopRafRef.current = 0;
      if (!isVisibleRef.current || document.hidden) return;

      const dt = lastFrameRef.current ? Math.min(0.034, (now - lastFrameRef.current) / 1000) : 1 / 60;
      lastFrameRef.current = now;

      const p = physRef.current;
      const reduced = reducedMotionRef.current;
      const dragging = dragRef.current.started;
      let allSettled = true;

      if (!isMobileRef.current) {
        if (reduced) {
          p.cur = p.target;
          p.vel = 0;
        } else {
          const h = dt / 3;
          for (let s = 0; s < 3; s++) {
            const acc = -SPRING_K * (p.cur - p.target) - SPRING_C * p.vel;
            p.vel += acc * h;
            p.cur += p.vel * h;
          }
          if (!dragging && Math.abs(p.cur - p.target) <= 0.0005 && Math.abs(p.vel) <= 0.0005) {
            p.cur = p.target;
            p.vel = 0;
          } else {
            allSettled = false;
          }
        }
      } else {
        const subH = dt / 3;
        for (let a = 0; a < BODY_COUNT; a++) {
          const b = p.classic[a];
          const newGoal = wrapN(a - p.target);
          if (Math.abs(newGoal - b.goal) > BODY_COUNT / 2) {
            b.from = b.x;
            b.trip = true;
          }
          b.goal = newGoal;

          if (reduced) {
            b.x = b.goal;
            b.g = b.goal;
            b.v = 0;
            b.trip = false;
          } else {
            const tau = dragging ? 0.016 : b.trip ? 0.1 : 0.03 + 0.04 * Math.min(b.goal, 4);
            b.g += (b.goal - b.g) * (1 - Math.exp(-dt / tau));
            for (let s = 0; s < 3; s++) {
              const acc = -SPRING_K * (b.x - b.g) - SPRING_C * b.v;
              b.v += acc * subH;
              b.x += b.v * subH;
            }
            if (b.trip && Math.abs(b.x - b.goal) < 0.02) {
              b.trip = false;
            }
            if (
              !dragging &&
              Math.abs(b.x - b.goal) <= 0.0006 &&
              Math.abs(b.v) <= 0.0006
            ) {
              b.x = b.goal;
              b.g = b.goal;
              b.v = 0;
              b.trip = false;
            } else {
              allSettled = false;
            }
          }
        }
      }

      if (dragging) allSettled = false;

      if (allSettled) {
        p.still = true;
        setStill(true);
        renderAll(true);
      } else {
        if (p.still) {
          p.still = false;
          setStill(false);
        }
        renderAll(false);
        loopRafRef.current = requestAnimationFrame(step);
      }
    };

    loopRafRef.current = requestAnimationFrame(step);
  }, [renderAll]);

  // Measure layout geometry
  const measure = useCallback(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw <= 749;
    setIsMobile(mobile);
    isMobileRef.current = mobile;

    if (!mobile && mobileSheetCardKey) {
      setMobileSheetCardKey(null);
    }

    if (mobile) {
      if (vw !== storedVhRef.current.w || Math.abs(vh - storedVhRef.current.h) >= 160) {
        storedVhRef.current = { w: vw, h: vh };
      }
      const frameH = Math.round(storedVhRef.current.h * 1.09);
      section.style.setProperty('--rw-frame-h', `${frameH}px`);
    } else {
      const headerEl = document.querySelector('.shopify-section-group-header-group') as HTMLElement | null;
      const headerH = headerEl ? headerEl.getBoundingClientRect().height : 88;
      const frameH = Math.max(380, Math.round(vh - headerH));
      section.style.setProperty('--rw-frame-h', `${frameH}px`);
    }

    const rect = stage.getBoundingClientRect();
    const W = rect.width || vw;
    const H = rect.height || 560;

    const fs = mobile ? 1 : 1.08;
    const modelH = mobile
      ? Math.max(200, Math.round(H - 24 - 18))
      : Math.max(200, Math.round((H - 34 - 18) / 1.08));

    stage.style.setProperty('--rw-model-h', `${modelH}px`);
    stage.style.setProperty('--rw-fs', String(fs));

    const hx = mobile ? 0.3 * W : 0.5 * W;
    const hy = mobile ? 22 : 34;
    stage.style.setProperty('--rw-hx', `${hx}px`);
    stage.style.setProperty('--rw-hy', `${hy}px`);
    section.style.setProperty('--rw-ax', `${((hx / W) * 100).toFixed(2)}%`);

    physRef.current.W = W;
    physRef.current.H = H;
    physRef.current.fs = fs;
    physRef.current.unit = mobile ? Math.max(90, W * 0.32 * 1.6) : Math.max(120, 0.3 * W);

    requestAnimationFrame(() => {
      bodyRefs.current.forEach((el, idx) => {
        if (el) {
          physRef.current.bodyWidths[idx] = el.offsetWidth || Math.round(modelH * 0.5625);
        }
      });
      renderAll(physRef.current.still);
    });
  }, [mobileSheetCardKey, renderAll]);

  // Move to continuous target T
  const moveTo = useCallback(
    (T: number, silent = false) => {
      physRef.current.target = T;
      physRef.current.still = false;
      setStill(false);

      const nextIdx = modLook(Math.round(T));
      if (nextIdx !== activeIndexRef.current || !silent) {
        setZoomed(false);
        setMobileSheetCardKey(null);
        setHotPin(null);
        setPanelMessage('');
        setActiveIndex(nextIdx);

        if (!silent) {
          setPanelAnimKey((k) => k + 1);
          if (!reducedMotionRef.current) {
            setSweepKey((k) => k + 1);
          }
          setLiveAnnouncement(`Look ${nextIdx + 1}: ${RUNWAY_LOOKS[nextIdx].name}`);
        }
      }
      kickLoop();
    },
    [kickLoop]
  );

  const nextLook = useCallback(() => {
    moveTo(Math.round(physRef.current.target) + 1);
  }, [moveTo]);

  const prevLook = useCallback(() => {
    moveTo(Math.round(physRef.current.target) - 1);
  }, [moveTo]);

  const goLook = useCallback(
    (targetIdx: number) => {
      let d = (targetIdx - activeIndexRef.current) % TOTAL_LOOKS;
      if (d < 0) d += TOTAL_LOOKS;
      if (d > TOTAL_LOOKS / 2) d -= TOTAL_LOOKS;
      moveTo(Math.round(physRef.current.target) + d);
    },
    [moveTo]
  );

  // Autoplay loop & tick bar restart
  const restartAutoplayCycle = useCallback(() => {
    if (autoplayTimerRef.current) {
      window.clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }

    // Restart CSS fill animation on current tick
    tickRefs.current.forEach((btn) => btn?.classList.remove('is-run'));
    const currentTick = tickRefs.current[activeIndexRef.current];
    if (currentTick && playingRef.current) {
      void currentTick.offsetWidth;
      currentTick.classList.add('is-run');
    }

    if (!playingRef.current) return;

    autoplayTimerRef.current = window.setTimeout(() => {
      if (
        playingRef.current &&
        isVisibleRef.current &&
        !dragRef.current.started &&
        !document.hidden &&
        !panelHoverRef.current &&
        !zoomedRef.current &&
        !engagedRef.current
      ) {
        nextLook();
      } else {
        restartAutoplayCycle();
      }
    }, 5000);
  }, [nextLook]);

  useEffect(() => {
    restartAutoplayCycle();
    return () => {
      if (autoplayTimerRef.current) {
        window.clearTimeout(autoplayTimerRef.current);
      }
    };
  }, [activeIndex, playing, restartAutoplayCycle]);

  const engageUser = useCallback(() => {
    setEngaged(true);
    engagedRef.current = true;
    setPlaying(false);
    playingRef.current = false;
  }, []);

  // Init measurement, observers, and autoplay
  useEffect(() => {
    measure();
    kickLoop();

    if (!reducedMotionRef.current) {
      setPlaying(true);
      playingRef.current = true;
    }

    let resizeTimer: number | null = null;
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 120);
    };
    window.addEventListener('resize', onResize);

    const ro = new ResizeObserver(() => measure());
    if (stageRef.current) ro.observe(stageRef.current);

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        isVisibleRef.current = visible;
        if (visible) kickLoop();
      },
      { threshold: 0 }
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    const onVisibilityChange = () => {
      if (!document.hidden && isVisibleRef.current) kickLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      if (loopRafRef.current) cancelAnimationFrame(loopRafRef.current);
      if (cursorStateRef.current.rafId) cancelAnimationFrame(cursorStateRef.current.rafId);
    };
  }, [kickLoop, measure]);

  // Open Lightbox with FLIP grow
  const openLightbox = useCallback(() => {
    engageUser();
    setHotPin(null);

    const stage = stageRef.current;
    const heroEl = heroRefs.current[activeIndexRef.current];
    const heroFig = heroEl?.querySelector('.rw__figure') as HTMLElement | null;
    const lbStage = sectionRef.current?.querySelector('.rw__lb-stage') as HTMLElement | null;

    if (lbStage) {
      const r = lbStage.getBoundingClientRect();
      const h = Math.max(160, Math.min(r.height || 520, (r.width || 400) / 0.5625));
      setLbModelHeight(Math.round(h));
    }

    setZoomed(true);

    requestAnimationFrame(() => {
      if (reducedMotionRef.current || !heroFig || !lbModelRef.current) {
        setLbFlipStyle({});
        lbCloseRef.current?.focus();
        return;
      }
      const a = heroFig.getBoundingClientRect();
      const b = lbModelRef.current.getBoundingClientRect();
      if (a.height > 0 && b.height > 0) {
        const dx = a.left - b.left;
        const dy = a.bottom - b.bottom;
        const s = a.height / b.height;
        const el = lbModelRef.current;
        el.style.transition = 'none';
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${s})`;
        void el.offsetWidth;
        el.style.transition = '';
        el.style.transform = '';
      }
      lbCloseRef.current?.focus();
    });

    void stage;
  }, [engageUser]);

  const closeLightbox = useCallback(() => {
    const heroEl = heroRefs.current[activeIndexRef.current];
    const heroFig = heroEl?.querySelector('.rw__figure') as HTMLElement | null;
    if (!reducedMotionRef.current && heroFig && lbModelRef.current) {
      const a = heroFig.getBoundingClientRect();
      const b = lbModelRef.current.getBoundingClientRect();
      if (a.height > 0 && b.height > 0) {
        const dx = a.left - b.left;
        const dy = a.bottom - b.bottom;
        const s = a.height / b.height;
        lbModelRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${s})`;
      }
    }
    setZoomed(false);
    setHotPin(null);
    stageRef.current?.focus();
  }, []);

  // Pin / Card hot linking
  const activateHotPin = useCallback((pinNum: number, shouldScroll: boolean) => {
    engageUser();
    setHotPin(pinNum);

    if (shouldScroll) {
      const cardKey = `${activeIndexRef.current}-${pinNum}`;
      const cardEl = itemRefs.current[cardKey];
      const listEl = panelListRef.current;
      const behavior: ScrollBehavior = reducedMotionRef.current ? 'auto' : 'smooth';

      if (cardEl && listEl) {
        if (isMobileRef.current) {
          const left = cardEl.getBoundingClientRect().left - listEl.getBoundingClientRect().left - 20;
          listEl.scrollBy({ left, behavior });
        } else if (listEl.scrollHeight > listEl.clientHeight) {
          listEl.scrollTo({
            top: cardEl.offsetTop - listEl.offsetTop - 12,
            behavior,
          });
        } else {
          const rect = cardEl.getBoundingClientRect();
          if (rect.top < 0 || rect.bottom > window.innerHeight - 140) {
            window.scrollBy({ top: rect.top - 0.3 * window.innerHeight, behavior });
          }
        }
      }
    }
  }, [engageUser]);

  // Custom inertial cursor handlers
  const updateCursorVisual = useCallback(() => {
    const c = cursorRef.current;
    if (!c) return;
    const cs = cursorStateRef.current;
    c.style.transform = `translate3d(${cs.x.toFixed(1)}px, ${cs.y.toFixed(1)}px, 0)`;
    c.classList.toggle('is-on', cs.on);
    c.classList.toggle('is-view', cs.view);
    c.classList.toggle('is-link', cs.link);
  }, []);

  const tickCursor = useCallback(() => {
    const cs = cursorStateRef.current;
    cs.rafId = 0;
    const factor = reducedMotionRef.current ? 1 : 0.18;
    cs.x += (cs.tx - cs.x) * factor;
    cs.y += (cs.ty - cs.y) * factor;
    updateCursorVisual();
    if (Math.hypot(cs.tx - cs.x, cs.ty - cs.y) >= 0.2) {
      cs.rafId = requestAnimationFrame(tickCursor);
    }
  }, [updateCursorVisual]);

  const handleStagePointerMoveCursor = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!supportsFineCursor || e.pointerType !== 'mouse') return;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const cs = cursorStateRef.current;
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (!cs.on) {
        cs.x = nx;
        cs.y = ny;
        cs.on = true;
      }
      cs.tx = nx;
      cs.ty = ny;

      const target = e.target as HTMLElement | null;
      cs.view = Boolean(target?.closest('[data-rw-zoom]')) && !dragRef.current.started;
      cs.link = Boolean(target?.closest('.rw__pin, .rw__hit')) && !dragRef.current.started;

      if (!cs.rafId) {
        cs.rafId = requestAnimationFrame(tickCursor);
      }
    },
    [supportsFineCursor, tickCursor]
  );

  // Pointer drag / swipe
  const handleStagePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement)?.closest('.rw__pin')) return;

    dragRef.current = {
      active: true,
      started: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTarget: physRef.current.target,
      lastClickSuppressAt: dragRef.current.lastClickSuppressAt,
      samples: [{ x: e.clientX, time: performance.now() }],
    };
  }, []);

  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      handleStagePointerMoveCursor(e);
      const d = dragRef.current;
      if (!d.active) return;
      if (e.pointerType === 'mouse' && e.buttons === 0) {
        d.active = false;
        d.started = false;
        setDraggingUi(false);
        return;
      }

      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;

      if (!d.started) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
          d.active = false;
          return;
        }
        if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
          d.started = true;
          setDraggingUi(true);
          try {
            stageRef.current?.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        } else {
          return;
        }
      }

      const now = performance.now();
      d.samples.push({ x: e.clientX, time: now });
      if (d.samples.length > 6) d.samples.shift();

      physRef.current.target = d.startTarget - dx / physRef.current.unit;
      kickLoop();
    },
    [handleStagePointerMoveCursor, kickLoop]
  );

  const handleStagePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d.active) return;
      const wasStarted = d.started;
      d.active = false;
      d.started = false;
      setDraggingUi(false);

      if (!wasStarted) return;
      d.lastClickSuppressAt = performance.now();

      try {
        if (stageRef.current?.hasPointerCapture(e.pointerId)) {
          stageRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }

      const dx = e.clientX - d.startX;
      const first = d.samples[0];
      const last = d.samples[d.samples.length - 1];
      const dt = first && last ? Math.max(1, last.time - first.time) : 100;
      const vx = first && last ? (last.x - first.x) / dt : 0; // px/ms
      const from = Math.round(d.startTarget);

      if (isMobileRef.current) {
        if (Math.abs(dx) > 30 || Math.abs(vx) > 0.3) {
          moveTo(from + (dx > 0 ? -1 : 1));
        } else {
          moveTo(from);
        }
      } else {
        let dest = Math.round(physRef.current.target - (vx * 160) / physRef.current.unit);
        if (dest === from && Math.abs(vx) > 0.3) {
          dest = from + (vx > 0 ? -1 : 1);
        }
        dest = clamp(dest, from - 2, from + 2);
        moveTo(dest);
      }
    },
    [moveTo]
  );

  const handleStageClickCapture = useCallback((e: React.MouseEvent) => {
    if (performance.now() - dragRef.current.lastClickSuppressAt < 60) {
      e.stopPropagation();
      e.preventDefault();
    }
  }, []);

  // Trackpad horizontal wheel
  const handleStageWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (now < wheelLockUntilRef.current) return;
      wheelAccRef.current += e.deltaX;
      if (Math.abs(wheelAccRef.current) > 45) {
        if (wheelAccRef.current > 0) nextLook();
        else prevLook();
        wheelAccRef.current = 0;
        wheelLockUntilRef.current = now + 520;
      }
    },
    [nextLook, prevLook]
  );

  // Keyboard shortcuts
  const handleStageKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextLook();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevLook();
      }
    },
    [nextLook, prevLook]
  );

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (mobileSheetCardKey) {
        setMobileSheetCardKey(null);
      } else if (zoomedRef.current) {
        closeLightbox();
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [closeLightbox, mobileSheetCardKey]);

  // Add single piece handler
  const handleConfirmSingle = useCallback(
    async (lookIndex: number, cardNumber: number, productId: string) => {
      const key = `${lookIndex}-${cardNumber}`;
      if (addedCards[key] || loadingCards[key]) return;
      const product = PRODUCTS[productId];
      const size = selectedSizes[key] || product.sizes[0];
      const variant = product.variants.find((v) => v.optionValue === size);
      if (!variant) {
        setPanelMessage("Couldn't add to bag. Please try again.");
        return;
      }

      setTouchedCards((prev) => ({ ...prev, [key]: true }));
      setLoadingCards((prev) => ({ ...prev, [key]: true }));
      setPanelMessage('');

      try {
        await onAddItems([{ productId, variantId: variant.id, size }]);
        setAddedCards((prev) => ({ ...prev, [key]: true }));
        setOpenPickers((prev) => ({ ...prev, [key]: false }));
        if (mobileSheetCardKey === key) setMobileSheetCardKey(null);
        if (isMobileRef.current && !reducedMotionRef.current && navigator.vibrate) {
          navigator.vibrate(12);
        }
      } catch {
        setPanelMessage("Couldn't add to bag. Please try again.");
      } finally {
        setLoadingCards((prev) => ({ ...prev, [key]: false }));
      }
    },
    [addedCards, loadingCards, mobileSheetCardKey, onAddItems, selectedSizes]
  );

  // Add full look handler
  const isCurrentLookComplete = useMemo(() => {
    return currentLook.items.every((item) => addedCards[`${currentLook.index}-${item.cardNumber}`]);
  }, [addedCards, currentLook]);

  const handleAddFullLook = useCallback(async () => {
    if (isCurrentLookComplete || bundleLoading) return;
    engageUser();
    setPanelMessage('');

    const remaining = currentLook.items.filter(
      (item) => !addedCards[`${currentLook.index}-${item.cardNumber}`]
    );
    const ready = remaining.filter((item) => touchedCards[`${currentLook.index}-${item.cardNumber}`]);
    const pending = remaining.filter((item) => !touchedCards[`${currentLook.index}-${item.cardNumber}`]);

    if (ready.length > 0) {
      setBundleLoading(true);
      const loadingPatch: Record<string, boolean> = {};
      ready.forEach((item) => {
        loadingPatch[`${currentLook.index}-${item.cardNumber}`] = true;
      });
      setLoadingCards((prev) => ({ ...prev, ...loadingPatch }));

      try {
        await onAddItems(
          ready.map((item) => {
            const key = `${currentLook.index}-${item.cardNumber}`;
            const product = PRODUCTS[item.productId];
            const size = selectedSizes[key] || product.sizes[0];
            const variant = product.variants.find((v) => v.optionValue === size) || product.variants[0];
            return { productId: item.productId, variantId: variant.id, size };
          })
        );
        const addedPatch: Record<string, boolean> = {};
        ready.forEach((item) => {
          addedPatch[`${currentLook.index}-${item.cardNumber}`] = true;
        });
        setAddedCards((prev) => ({ ...prev, ...addedPatch }));
      } catch {
        setPanelMessage("Couldn't add to bag. Please try again.");
      } finally {
        const clearLoading: Record<string, boolean> = {};
        ready.forEach((item) => {
          clearLoading[`${currentLook.index}-${item.cardNumber}`] = false;
        });
        setLoadingCards((prev) => ({ ...prev, ...clearLoading }));
        setBundleLoading(false);
      }
    }

    if (pending.length > 0) {
      if (isMobileRef.current) {
        const firstKey = `${currentLook.index}-${pending[0].cardNumber}`;
        setMobileSheetCardKey(firstKey);
      } else {
        const openPatch: Record<string, boolean> = {};
        pending.forEach((item) => {
          openPatch[`${currentLook.index}-${item.cardNumber}`] = true;
        });
        setOpenPickers((prev) => ({ ...prev, ...openPatch }));
        const firstCardEl = itemRefs.current[`${currentLook.index}-${pending[0].cardNumber}`];
        firstCardEl?.scrollIntoView({
          block: 'nearest',
          behavior: reducedMotionRef.current ? 'auto' : 'smooth',
        });
      }
      const names = pending.map((item) => PRODUCTS[item.productId].name).join(', ');
      setPanelMessage(`Pick a size for: ${names}`);
    }
  }, [
    addedCards,
    bundleLoading,
    currentLook,
    engageUser,
    isCurrentLookComplete,
    onAddItems,
    selectedSizes,
    touchedCards,
  ]);

  // Helper to toggle picker
  const togglePicker = (lookIndex: number, cardNumber: number) => {
    engageUser();
    const key = `${lookIndex}-${cardNumber}`;
    if (addedCards[key]) return;
    if (isMobile) {
      setMobileSheetCardKey((prev) => (prev === key ? null : key));
    } else {
      setOpenPickers((prev) => ({ ...prev, [key]: !prev[key] }));
    }
  };

  // Mobile sheet item details if open
  const mobileSheetItem = useMemo(() => {
    if (!mobileSheetCardKey) return null;
    const [lIdxStr, cNumStr] = mobileSheetCardKey.split('-');
    const lIdx = Number(lIdxStr);
    const cNum = Number(cNumStr);
    const look = RUNWAY_LOOKS[lIdx];
    const item = look?.items.find((it) => it.cardNumber === cNum);
    if (!look || !item) return null;
    return {
      key: mobileSheetCardKey,
      look,
      item,
      product: PRODUCTS[item.productId],
    };
  }, [mobileSheetCardKey]);

  return (
    <section
      ref={sectionRef}
      id="Runway-highlight-stitches"
      className={[
        'rw rw--add-icon rw--popup rw--list has-dividers has-border rw--js is-revealed',
        still ? 'rw--still' : '',
        playing ? 'is-playing' : '',
        zoomed ? 'rw--zoom' : '',
        draggingUi ? 'is-dragging' : '',
        supportsFineCursor ? 'rw--cursor' : '',
        mobileSheetCardKey ? 'rw--picking' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        ['--rw-progress' as string]: ((activeIndex + 1) / TOTAL_LOOKS).toFixed(3),
      }}
    >
      <div className="rw__sticky">
        <div className="rw__grid">
          {/* LEFT STAGE COLUMN */}
          <div className="rw__left">
            <div className="rw__head">
              <div className="rw__intro">
                <span className="rw__kicker-brand">Highlight Stitches · Lagos Tailoring &amp; Merchandise</span>
                <h1 className="rw__title">Try the Look.</h1>
                <p className="rw__sub">
                  Senator kaftans, tailored street sets, polos, and lab-coats. Drag the ring or tap a pin to inspect each piece.
                </p>
              </div>
              <span className="rw__sr" aria-live="polite" aria-atomic="true">
                {liveAnnouncement}
              </span>
            </div>

            <div
              ref={stageRef}
              className={`rw__stage ${sweepKey > 0 ? 'is-sweep' : ''}`}
              tabIndex={0}
              role="region"
              aria-roledescription="carousel"
              aria-label="Highlight Stitches Runway — use arrow keys or drag to change look"
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              onPointerLeave={() => {
                cursorStateRef.current.on = false;
                cursorStateRef.current.link = false;
                cursorStateRef.current.view = false;
                updateCursorVisual();
              }}
              onClickCapture={handleStageClickCapture}
              onWheel={handleStageWheel}
              onKeyDown={handleStageKeyDown}
            >
              {/* 12 Ring / Line Queue Bodies */}
              <div className="rw__actors" data-rw-actors>
                {Array.from({ length: BODY_COUNT }, (_, a) => {
                  const look = RUNWAY_LOOKS[a % TOTAL_LOOKS];
                  const isClone = a >= TOTAL_LOOKS;
                  const foot = footOffsets[look.index] ?? 0;

                  // Accessibility rank check
                  let rank = (a - activeIndex) % BODY_COUNT;
                  if (rank > BODY_COUNT / 2) rank -= BODY_COUNT;
                  if (rank < -BODY_COUNT / 2) rank += BODY_COUNT;
                  const maxAcc = isMobile ? 3 : 2;
                  const isAccessible = rank !== 0 && Math.abs(rank) <= maxAcc;

                  return (
                    <div
                      key={a}
                      ref={(el) => {
                        bodyRefs.current[a] = el;
                      }}
                      className="rw__model"
                      data-rw-model
                      data-index={look.index}
                      data-rw-clone={isClone ? '' : undefined}
                      aria-hidden={isAccessible ? undefined : 'true'}
                    >
                      <span className="rw__shadow" />
                      <div className="rw__figure" style={{ ['--rw-ar' as string]: '0.5625' }}>
                        <div className="rw__art" style={{ ['--rw-foot' as string]: foot }}>
                          <img
                            src={look.modelSrc640}
                            srcSet={`${look.modelSrc640} 640w, ${look.modelSrc1080} 1080w`}
                            sizes="(min-width: 1800px) 540px, (min-width: 750px) 420px, 320px"
                            loading={isClone ? 'lazy' : 'eager'}
                            decoding="async"
                            width={1100}
                            height={1956}
                            draggable={false}
                            data-model-image=""
                            alt={look.name}
                            className={decodedUrls[look.modelSrc640] ? 'is-decoded' : ''}
                            onLoad={() =>
                              setDecodedUrls((prev) => ({ ...prev, [look.modelSrc640]: true }))
                            }
                          />
                          <button
                            type="button"
                            className="rw__hit"
                            data-rw-go={look.index}
                            aria-label={`Look ${look.index + 1}: ${look.name}`}
                            tabIndex={isAccessible ? 0 : -1}
                            onClick={() => {
                              const offset = a - Math.round(physRef.current.target);
                              let k = ((offset % BODY_COUNT) + BODY_COUNT) % BODY_COUNT;
                              if (k > BODY_COUNT / 2) k -= BODY_COUNT;
                              if (k === 0) openLightbox();
                              else moveTo(Math.round(physRef.current.target) + k);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 6 Active Hero Layers */}
              <div className="rw__heroes" data-rw-heroes>
                {RUNWAY_LOOKS.map((look) => {
                  const isOn = look.index === activeIndex;
                  const foot = footOffsets[look.index] ?? 0;
                  return (
                    <div
                      key={look.key}
                      ref={(el) => {
                        heroRefs.current[look.index] = el;
                      }}
                      className={`rw__hero ${isOn ? 'is-on' : ''}`}
                      data-rw-hero
                      data-index={look.index}
                      data-name={look.name}
                      data-label={`Look ${look.index + 1}: ${look.name}`}
                      data-probe={look.modelSrc640}
                      aria-hidden={isOn ? undefined : 'true'}
                    >
                      <div className="rw__morph">
                        <span className="rw__shadow" />
                        <div className="rw__figure" style={{ ['--rw-ar' as string]: '0.5625' }}>
                          <div className="rw__art" style={{ ['--rw-foot' as string]: foot }}>
                            <img
                              src={look.modelSrc640}
                              srcSet={`${look.modelSrc640} 640w, ${look.modelSrc1080} 1080w`}
                              sizes="(min-width: 1800px) 540px, (min-width: 750px) 420px, 320px"
                              loading="eager"
                              decoding="async"
                              width={1100}
                              height={1956}
                              draggable={false}
                              data-model-image=""
                              alt={look.name}
                              className={decodedUrls[look.modelSrc640] ? 'is-decoded' : ''}
                            />
                            <button
                              type="button"
                              className="rw__zoom"
                              data-rw-zoom
                              aria-label={`View look: ${look.name}`}
                              tabIndex={isOn ? 0 : -1}
                              onClick={openLightbox}
                            />
                            <div className="rw__pins">
                              {look.pins.map((pin) => (
                                <button
                                  key={pin.number}
                                  type="button"
                                  className={`rw__pin ${hotPin === pin.number ? 'is-hot' : ''}`}
                                  data-rw-pin={pin.number}
                                  data-tip={PRODUCTS[pin.productId].name}
                                  style={{
                                    left: `${pin.leftPct}%`,
                                    top: `${pin.topPct}%`,
                                    ['--pi' as string]: pin.number,
                                  }}
                                  aria-label={`${pin.number}: ${PRODUCTS[pin.productId].name}`}
                                  tabIndex={-1}
                                  onClick={() => activateHotPin(pin.number, true)}
                                >
                                  <span className="rw__pin-dot">{pin.number}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Light Sweep */}
              <span key={sweepKey} className="rw__sweep" />

              {/* Custom Inertial Cursor */}
              {supportsFineCursor && (
                <span ref={cursorRef} className="rw__cursor" data-rw-cursor>
                  <span className="rw__cursor-in">
                    <span className="rw__cursor-label rw__cursor-drag">Drag</span>
                    <span className="rw__cursor-label rw__cursor-view">View</span>
                  </span>
                </span>
              )}

              {/* Mobile Walk Progress Line */}
              <span className="rw__walk">
                <span className="rw__walk-line" />
              </span>
            </div>

            {/* Desktop Controls Row */}
            <div className="rw__controls">
              <button
                type="button"
                className="rw__icon"
                data-rw-prev
                aria-label="Previous look"
                onClick={prevLook}
              >
                <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M25 7H1M7 1L1 7l6 6" />
                </svg>
              </button>

              <div className="rw__ticks">
                {RUNWAY_LOOKS.map((look) => {
                  const isCurrent = look.index === activeIndex;
                  const isPast = look.index < activeIndex;
                  return (
                    <button
                      key={look.key}
                      ref={(el) => {
                        tickRefs.current[look.index] = el;
                      }}
                      type="button"
                      className={`rw__tick ${isPast ? 'is-past' : ''}`}
                      data-rw-tick={look.index}
                      aria-current={isCurrent ? 'true' : 'false'}
                      aria-label={`Look ${look.index + 1}: ${look.name}`}
                      onClick={() => goLook(look.index)}
                    >
                      <span className="rw__tick-bar" />
                      <span className="rw__tick-label">
                        {String(look.index + 1).padStart(2, '0')}
                        <span className="rw__tick-name">&nbsp;&nbsp;{look.name}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="rw__icon rw__auto"
                data-rw-auto
                aria-pressed={playing ? 'true' : 'false'}
                aria-label={playing ? 'Pause autoplay' : 'Play autoplay'}
                onClick={() => {
                  if (!playing) {
                    setEngaged(false);
                    engagedRef.current = false;
                    setPlaying(true);
                    playingRef.current = true;
                  } else {
                    setPlaying(false);
                    playingRef.current = false;
                  }
                }}
              >
                {playing ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6.5 4.5h3.5v15H6.5zM14 4.5h3.5v15H14z" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 4.5v15l12.5-7.5z" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                className="rw__icon"
                data-rw-next
                aria-label="Next look"
                onClick={nextLook}
              >
                <svg width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 7h24M19 1l6 6-6 6" />
                </svg>
              </button>
            </div>

            {/* Lightbox ("View Look") Popup */}
            <div
              className="rw__lb"
              data-rw-lb
              data-word="Look"
              role="region"
              aria-label="View look"
              aria-hidden={!zoomed}
            >
              <div
                className="rw__lb-stage"
                data-rw-lb-stage
                onClick={(e) => {
                  if (e.target === e.currentTarget) closeLightbox();
                }}
              >
                {zoomed && (
                  <div
                    ref={lbModelRef}
                    className="rw__lb-model"
                    style={{
                      ['--rw-model-h' as string]: `${lbModelHeight}px`,
                      ...lbFlipStyle,
                    }}
                  >
                    <span className="rw__shadow" />
                    <div className="rw__figure" style={{ ['--rw-ar' as string]: '0.5625' }}>
                      <div
                        className="rw__art"
                        style={{ ['--rw-foot' as string]: footOffsets[currentLook.index] ?? 0 }}
                      >
                        <img
                          src={currentLook.modelSrc640}
                          srcSet={`${currentLook.modelSrc640} 640w, ${currentLook.modelSrc1080} 1080w`}
                          sizes={`${Math.round(lbModelHeight * 0.5625)}px`}
                          loading="eager"
                          decoding="async"
                          width={1100}
                          height={1956}
                          draggable={false}
                          data-model-image=""
                          alt={currentLook.name}
                          className="is-decoded"
                        />
                        <div className="rw__pins">
                          {currentLook.pins.map((pin) => (
                            <button
                              key={pin.number}
                              type="button"
                              className={`rw__pin ${hotPin === pin.number ? 'is-hot' : ''}`}
                              data-rw-pin={pin.number}
                              data-tip={PRODUCTS[pin.productId].name}
                              style={{
                                left: `${pin.leftPct}%`,
                                top: `${pin.topPct}%`,
                                ['--pi' as string]: pin.number,
                              }}
                              aria-label={`${pin.number}: ${PRODUCTS[pin.productId].name}`}
                              tabIndex={0}
                              onClick={() => activateHotPin(pin.number, true)}
                            >
                              <span className="rw__pin-dot">{pin.number}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="rw__lb-top">
                <p className="rw__lb-cap">
                  <span className="rw__lb-kicker" data-rw-lb-kicker>
                    Look {String(currentLook.index + 1).padStart(2, '0')} · {currentLook.district}
                  </span>
                  <span className="rw__lb-name" data-rw-lb-name>
                    {currentLook.name}
                  </span>
                </p>
                <button
                  ref={lbCloseRef}
                  type="button"
                  className="rw__lb-close"
                  data-rw-zoom-close
                  aria-label="Close"
                  onClick={closeLightbox}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M5 5l14 14M19 5L5 19" />
                  </svg>
                </button>
              </div>

              <p className="rw__lb-hint">Tap a pin to inspect and select the piece</p>
            </div>
          </div>

          {/* RIGHT PANEL ("IN THIS LOOK") */}
          <aside
            className="rw__panel has-rule"
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') panelHoverRef.current = true;
            }}
            onPointerLeave={() => {
              panelHoverRef.current = false;
            }}
          >
            <div className="rw__panel-inner">
              <div className="rw__panel-head">
                <div>
                  <h2 className="rw__panel-title">In this look</h2>
                  <span className="rw__label is-swap" key={`count-${activeIndex}`}>
                    {currentLook.items.length} pieces · {currentLook.district}
                  </span>
                </div>
                <div className="rw__currency-toggle" role="group" aria-label="Currency selector">
                  <button
                    type="button"
                    className={`rw__currency-btn ${currency === 'NGN' ? 'is-active' : ''}`}
                    onClick={() => onCurrencyChange('NGN')}
                  >
                    ₦ NGN
                  </button>
                  <button
                    type="button"
                    className={`rw__currency-btn ${currency === 'USD' ? 'is-active' : ''}`}
                    onClick={() => onCurrencyChange('USD')}
                  >
                    $ USD
                  </button>
                </div>
              </div>

              <div
                key={`look-panel-${currentLook.key}-${panelAnimKey}`}
                className={`rw__look-panel is-in ${isCurrentLookComplete ? 'is-complete' : ''}`}
                data-rw-panel={currentLook.index}
              >
                {/* Mobile Look Title Bar */}
                <div className="rw__mhead">
                  <span className="rw__mhead-title">{currentLook.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="rw__label">{currentLook.items.length} pieces</span>
                    <button
                      type="button"
                      className="rw__currency-btn is-active"
                      onClick={() => onCurrencyChange(currency === 'NGN' ? 'USD' : 'NGN')}
                      aria-label="Toggle currency"
                    >
                      {currency === 'NGN' ? '₦' : '$'}
                    </button>
                  </div>
                </div>

                {/* Product List */}
                <ul ref={panelListRef} className="rw__items" role="list">
                  {currentLook.items.map((item) => {
                    const product = PRODUCTS[item.productId];
                    const key = `${currentLook.index}-${item.cardNumber}`;
                    const isPicking = Boolean(openPickers[key]) || mobileSheetCardKey === key;
                    const isLoading = Boolean(loadingCards[key]);
                    const isAdded = Boolean(addedCards[key]);
                    const isHot = hotPin === item.cardNumber;
                    const selectedSize = selectedSizes[key] || product.sizes[0];
                    const pickerId = `Picker-hs-${currentLook.key}-${item.cardNumber}`;
                    const radioName = `Opt-hs-${currentLook.key}-${item.cardNumber}-1`;

                    return (
                      <li
                        key={key}
                        ref={(el) => {
                          itemRefs.current[key] = el;
                        }}
                        className={[
                          'rw__item',
                          isHot ? 'is-hot' : '',
                          isPicking ? 'is-picking' : '',
                          isLoading ? 'is-loading' : '',
                          isAdded ? 'is-added' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        data-rw-card={item.cardNumber}
                        style={{ ['--i' as string]: item.cardNumber }}
                        data-title={product.name}
                        onPointerEnter={(e) => {
                          if (e.pointerType === 'mouse') setHotPin(item.cardNumber);
                        }}
                        onPointerLeave={() => setHotPin(null)}
                      >
                        {item.tag && (
                          <span className="rw__tag">
                            <span className="rw__tag-text">{item.tag}</span>
                          </span>
                        )}

                        <a
                          href="#atelier"
                          className="rw__media"
                          tabIndex={-1}
                          aria-hidden="true"
                          onClick={(e) => {
                            e.preventDefault();
                            togglePicker(currentLook.index, item.cardNumber);
                          }}
                        >
                          <img
                            src={product.image}
                            width={product.width}
                            height={product.height}
                            loading="lazy"
                            decoding="async"
                            alt=""
                          />
                          <span className="rw__num">{item.cardNumber}</span>
                        </a>

                        <div className="rw__info">
                          <span className="rw__type">{product.vendorLine}</span>
                          <a
                            href="#atelier"
                            className="rw__name"
                            onClick={(e) => {
                              e.preventDefault();
                              togglePicker(currentLook.index, item.cardNumber);
                            }}
                          >
                            {product.name}
                          </a>
                          <span className="rw__price">
                            <span>{formatMoney(product.priceNgn, product.priceUsd, currency)}</span>
                          </span>
                        </div>

                        <button
                          type="button"
                          className="rw__add"
                          data-rw-add
                          aria-expanded={isPicking ? 'true' : 'false'}
                          aria-controls={pickerId}
                          aria-label={
                            isAdded
                              ? `Added to bag: ${product.name}`
                              : `Add to bag: ${product.name}`
                          }
                          onClick={() => togglePicker(currentLook.index, item.cardNumber)}
                        >
                          <svg className="rw__ico-plus" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3">
                            <path d="M12 4v16M4 12h16" />
                          </svg>
                          <svg className="rw__ico-check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M4.5 12.5l5 5L19.5 7" />
                          </svg>
                          <svg className="rw__ico-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M12 3a9 9 0 1 1-9 9" />
                          </svg>
                        </button>

                        {/* Desktop Inline Size Picker */}
                        {!isMobile && openPickers[key] && !isAdded && (
                          <div id={pickerId} className="rw__picker" data-rw-picker>
                            <fieldset className="rw__opt">
                              <legend className="rw__opt-name">{product.optionLegend}</legend>
                              <div className="rw__pills">
                                {product.sizes.map((sizeVal) => (
                                  <label key={sizeVal} className="rw__pill">
                                    <input
                                      type="radio"
                                      name={radioName}
                                      value={sizeVal}
                                      checked={selectedSize === sizeVal}
                                      onChange={() => {
                                        engageUser();
                                        setSelectedSizes((prev) => ({ ...prev, [key]: sizeVal }));
                                        setTouchedCards((prev) => ({ ...prev, [key]: true }));
                                      }}
                                    />
                                    <span className="rw__pill-label">{sizeVal}</span>
                                  </label>
                                ))}
                              </div>
                            </fieldset>
                            <button
                              type="button"
                              className="rw__confirm"
                              data-rw-confirm
                              onClick={() =>
                                handleConfirmSingle(currentLook.index, item.cardNumber, product.id)
                              }
                            >
                              <span>Add to bag</span>
                              <span className="rw__sr"> — {product.name}</span>
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {/* Bundle Footer */}
                <div className="rw__bundle has-rule">
                  {panelMessage && (
                    <p className="rw__msg" data-rw-msg role="status" aria-live="polite">
                      {panelMessage}
                    </p>
                  )}

                  <div className="rw__bundle-row">
                    <div className="rw__bundle-copy">
                      <span className="rw__bundle-title">Complete the look</span>
                      <span className="rw__bundle-note">Bundle all 3 and save 10%</span>
                    </div>
                    <div className="rw__bundle-price">
                      <s>{formatMoney(lookTotals.fullNgn, lookTotals.fullUsd, currency)}</s>
                      <strong>{formatMoney(lookTotals.bundleNgn, lookTotals.bundleUsd, currency)}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`rw__cta ${bundleLoading ? 'is-loading' : ''}`}
                    data-rw-all
                    onClick={handleAddFullLook}
                  >
                    <span className="rw__cta-add">Add full look to bag</span>
                    <span className="rw__cta-m">
                      Add full look — {formatMoney(lookTotals.bundleNgn, lookTotals.bundleUsd, currency)}
                    </span>
                    <span className="rw__cta-done">Full look in your bag</span>
                    <svg className="rw__cta-arrow" width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 7h24M19 1l6 6-6 6" />
                    </svg>
                    <svg className="rw__ico-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M12 3a9 9 0 1 1-9 9" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Bottom Size Sheet Portal */}
      {isMobile &&
        mobileSheetItem &&
        createPortal(
          <div className="rw-sheet-host is-open">
            <button
              type="button"
              className="rw__pick-scrim"
              aria-label="Close size picker"
              onClick={() => setMobileSheetCardKey(null)}
            />
            <div className="rw__picker" role="dialog" aria-modal="true" aria-label={mobileSheetItem.product.name}>
              <div className="rw__picker-head">
                <img
                  src={mobileSheetItem.product.image}
                  width={mobileSheetItem.product.mobileWidth}
                  height={mobileSheetItem.product.mobileHeight}
                  alt={mobileSheetItem.product.name}
                />
                <div className="rw__info">
                  <span className="rw__name">{mobileSheetItem.product.name}</span>
                  <span className="rw__price" style={{ color: '#66625c' }}>
                    {formatMoney(
                      mobileSheetItem.product.priceNgn,
                      mobileSheetItem.product.priceUsd,
                      currency
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  className="rw__icon"
                  aria-label="Close"
                  onClick={() => setMobileSheetCardKey(null)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M5 5l14 14M19 5L5 19" />
                  </svg>
                </button>
              </div>

              <fieldset className="rw__opt">
                <legend className="rw__opt-name">{mobileSheetItem.product.optionLegend}</legend>
                <div className="rw__pills">
                  {mobileSheetItem.product.sizes.map((sizeVal) => {
                    const currentSize =
                      selectedSizes[mobileSheetItem.key] || mobileSheetItem.product.sizes[0];
                    return (
                      <label key={sizeVal} className="rw__pill">
                        <input
                          type="radio"
                          name={`Mobile-opt-${mobileSheetItem.key}`}
                          value={sizeVal}
                          checked={currentSize === sizeVal}
                          onChange={() => {
                            engageUser();
                            setSelectedSizes((prev) => ({
                              ...prev,
                              [mobileSheetItem.key]: sizeVal,
                            }));
                            setTouchedCards((prev) => ({
                              ...prev,
                              [mobileSheetItem.key]: true,
                            }));
                          }}
                        />
                        <span className="rw__pill-label">{sizeVal}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <button
                type="button"
                className="rw__confirm"
                style={{ minHeight: 54 }}
                onClick={() =>
                  handleConfirmSingle(
                    mobileSheetItem.look.index,
                    mobileSheetItem.item.cardNumber,
                    mobileSheetItem.product.id
                  )
                }
              >
                Add to bag — {mobileSheetItem.product.name}
              </button>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

// Keep BagEntry export referenced cleanly
export type { BagEntry };
