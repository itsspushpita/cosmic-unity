import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CloseIcon,
  CloudIcon,
  HeartIcon,
  KnitDotsIcon,
  LeafIcon,
  TruckIcon,
} from './components/Icons';
import {
  COLOURWAYS,
  SIZE_CHART,
  START_INDEX,
  THEME_KEYS,
  type Colourway,
} from './data/colourways';

const DEFAULT_AR = 636 / 650; // natural aspect ratio of rotated real shoe.png
const WHEEL_COOLDOWN_MS = 1200;
const AUTOPLAY_INTERVAL_MS = 4200;
const BAG_START_SUBTOTAL = 132;
const BAG_FREE_SHIP = 150;
const SHOE_PRICE = 140;

function isSmallLayout(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(max-width: 820px)').matches ||
    window.matchMedia('(max-aspect-ratio: 1 / 1)').matches
  );
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getBoxAr(ar: number): number {
  return Math.max(1.15, ar);
}

function getStageFitStyle(ar: number, boxAr: number): React.CSSProperties {
  if (ar >= boxAr) {
    const hPct = (boxAr / ar) * 100;
    return {
      width: '100%',
      height: `${hPct}%`,
      left: '0%',
      top: `${100 - hPct}%`,
    };
  }
  const wPct = (ar / boxAr) * 100;
  return {
    height: '100%',
    width: `${wPct}%`,
    top: '0%',
    left: `${(100 - wPct) / 2}%`,
  };
}

function getBboxImgStyle(bbox: [number, number, number, number]): React.CSSProperties {
  const [x0, y0, x1, y1] = bbox;
  const bw = x1 - x0;
  const bh = y1 - y0;
  return {
    width: `${100 / bw}%`,
    height: `${100 / bh}%`,
    left: `${(-x0 / bw) * 100}%`,
    top: `${(-y0 / bh) * 100}%`,
  };
}

function applyTheme(shoe: Colourway, instant = false): void {
  const root = document.documentElement;
  if (instant) {
    root.classList.add('notr');
  }
  for (const key of THEME_KEYS) {
    root.style.setProperty(`--${key}`, shoe.theme[key]);
  }
  const isDark = shoe.colourway === 'Volt' || shoe.colourway === 'Navy';
  root.style.setProperty(
    '--spotColor',
    isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.7)'
  );
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', shoe.theme.bg);
  }
  if (instant) {
    void root.offsetWidth;
    requestAnimationFrame(() => {
      root.classList.remove('notr');
    });
  }
}

function buildGiantLines(container: HTMLElement, model: string, initialDown = false): HTMLElement[] {
  container.innerHTML = '';
  const words = model.toUpperCase().split(' ');
  const letters: HTMLElement[] = [];

  words.forEach((word) => {
    const wEl = document.createElement('span');
    wEl.className = 'w';
    for (const ch of word) {
      const cEl = document.createElement('span');
      cEl.className = 'ch';
      cEl.textContent = ch;
      if (initialDown) {
        cEl.style.transform = 'translateY(105%)';
      }
      wEl.appendChild(cEl);
      letters.push(cEl);
    }
    container.appendChild(wEl);
  });

  return letters;
}

export default function App() {
  const [activeIdx, setActiveIdx] = useState(START_INDEX);
  const [shoeAr, setShoeAr] = useState(DEFAULT_AR);
  const [bagCount, setBagCount] = useState(0);
  const [subtotal, setSubtotal] = useState(BAG_START_SUBTOTAL);
  const [freeShipUnlocked, setFreeShipUnlocked] = useState(false);
  const [modalOpen, setModalOpen] = useState<'size' | 'wish' | null>(null);
  const [selectedSize, setSelectedSize] = useState('10');
  const [wishlist, setWishlist] = useState<number[]>([]);

  const stageRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const prodRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const acctRef = useRef<HTMLDivElement>(null);
  const giantRef = useRef<HTMLHeadingElement>(null);
  const podiumRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const shoeWrapRef = useRef<HTMLDivElement>(null);
  const shoeFloatRef = useRef<HTMLDivElement>(null);
  const shoeLayerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const prodNumRef = useRef<HTMLSpanElement>(null);
  const prodModelRef = useRef<HTMLSpanElement>(null);
  const prodColourRef = useRef<HTMLSpanElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const arrowPrevRef = useRef<HTMLButtonElement>(null);
  const arrowNextRef = useRef<HTMLButtonElement>(null);
  const descRef = useRef<HTMLDivElement>(null);
  const featCardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const shipRef = useRef<HTMLDivElement>(null);
  const shotFillRef = useRef<HTMLDivElement>(null);
  const actRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const bagKeyRef = useRef<HTMLSpanElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const avatarImgRef = useRef<HTMLImageElement>(null);

  // Mutable animation & state refs
  const curRef = useRef(START_INDEX);
  const shoeArRef = useRef(DEFAULT_AR);
  const busyRef = useRef(false);
  const queuedIdxRef = useRef<number | null>(null);
  const nameTokenRef = useRef(0);
  const introDoneRef = useRef(false);
  const floatActiveRef = useRef(false);
  const autoplayTimerRef = useRef<number | null>(null);
  const autoplayStoppedRef = useRef(false);
  const bagCountRef = useRef(0);
  const freeShipRef = useRef(false);
  const modalOpenRef = useRef<'size' | 'wish' | null>(null);
  const reducedRef = useRef(false);
  const shoeAnimsRef = useRef<Map<number, Animation>>(new Map());
  const reticleAnimRef = useRef<Animation | null>(null);
  const goFnRef = useRef<(idx: number, opts?: { fromAutoplay?: boolean; immediate?: boolean }) => void>(() => {});
  const addToBagFnRef = useRef<() => void>(() => {});

  // Wheel gesture state
  const wheelStateRef = useRef({
    history: [] as number[],
    prevAbs: null as number | null,
    lastTime: 0,
    lastDir: 0,
    armed: true,
    lastStepAt: 0,
    queuedDir: 0,
    timer: null as number | null,
  });

  // Swipe state
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    modalOpenRef.current = modalOpen;
  }, [modalOpen]);

  const stopAutoplay = useCallback(() => {
    autoplayStoppedRef.current = true;
    if (autoplayTimerRef.current !== null) {
      window.clearInterval(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
  }, []);

  const updateGiantScale = useCallback((modelName: string) => {
    const ruler = rulerRef.current;
    if (!ruler) return;
    const mobile = isSmallLayout();
    const u = mobile
      ? Math.min(window.innerWidth / 430, (window.visualViewport?.height ?? window.innerHeight) / 860)
      : Math.min(window.innerWidth / 1440, window.innerHeight / 900);

    const baseFontSize = (mobile ? 100 : 230) * u;
    const maxLineWidth = (mobile ? 390 : 720) * u;

    ruler.style.fontSize = `${baseFontSize}px`;
    const words = modelName.toUpperCase().split(' ');
    let widest = 0;
    for (const w of words) {
      ruler.textContent = w;
      const wPx = ruler.getBoundingClientRect().width;
      if (wPx > widest) widest = wPx;
    }

    const gk = widest > 0 ? Math.min(1, maxLineWidth / widest) : 1;
    document.documentElement.style.setProperty('--gk', gk.toFixed(4));
  }, []);

  const syncRailAndReticle = useCallback((idx: number, animateReticle = true) => {
    const rail = railRef.current;
    const track = trackRef.current;
    const reticle = reticleRef.current;
    const thumb = thumbRefs.current[idx];
    if (!rail || !track || !reticle || !thumb) return;

    const mobile = isSmallLayout();
    const u = mobile
      ? Math.min(window.innerWidth / 430, (window.visualViewport?.height ?? window.innerHeight) / 860)
      : Math.min(window.innerWidth / 1440, window.innerHeight / 900);

    const cs = getComputedStyle(rail);
    let targetTransform = '';

    if (mobile) {
      const rpad = parseFloat(cs.paddingLeft) || 0;
      const innerView = Math.max(0, rail.clientWidth - rpad * 2);
      const trackLen = track.scrollWidth;
      const thumbCenter = thumb.offsetLeft + thumb.offsetWidth / 2;
      const rx = thumbCenter - reticle.offsetWidth / 2;
      const ry = -12 * u;
      targetTransform = `translate3d(${rx}px, ${ry}px, 0)`;

      const rawOffset = thumbCenter - innerView / 2;
      const maxOffset = Math.max(0, trackLen - innerView);
      const clampedOffset = Math.max(0, Math.min(rawOffset, maxOffset));

      if (!animateReticle || reducedRef.current) {
        const prev = track.style.transition;
        track.style.transition = 'none';
        track.style.transform = `translate3d(${-clampedOffset}px, 0, 0)`;
        void track.offsetWidth;
        track.style.transition = prev;
      } else {
        track.style.transform = `translate3d(${-clampedOffset}px, 0, 0)`;
      }
    } else {
      const rpad = parseFloat(cs.paddingTop) || 0;
      const innerView = Math.max(0, rail.clientHeight - rpad * 2);
      const trackLen = track.scrollHeight;
      const thumbCenter = thumb.offsetTop + thumb.offsetHeight / 2;
      const rx = -20 * u;
      const ry = thumbCenter - reticle.offsetHeight / 2;
      targetTransform = `translate3d(${rx}px, ${ry}px, 0)`;

      const rawOffset = thumbCenter - innerView / 2;
      const maxOffset = Math.max(0, trackLen - innerView);
      const clampedOffset = Math.max(0, Math.min(rawOffset, maxOffset));

      if (!animateReticle || reducedRef.current) {
        const prev = track.style.transition;
        track.style.transition = 'none';
        track.style.transform = `translate3d(0, ${-clampedOffset}px, 0)`;
        void track.offsetWidth;
        track.style.transition = prev;
      } else {
        track.style.transform = `translate3d(0, ${-clampedOffset}px, 0)`;
      }
    }

    if (!animateReticle || reducedRef.current) {
      if (reticleAnimRef.current) {
        reticleAnimRef.current.cancel();
        reticleAnimRef.current = null;
      }
      reticle.style.transform = targetTransform;
      return;
    }

    const fromTransform = getComputedStyle(reticle).transform;
    if (reticleAnimRef.current) {
      reticleAnimRef.current.cancel();
    }
    reticleAnimRef.current = reticle.animate(
      [
        { transform: fromTransform === 'none' ? targetTransform : fromTransform },
        { transform: targetTransform },
      ],
      {
        duration: 750,
        easing: 'cubic-bezier(.22,1,.36,1)',
        fill: 'forwards',
      }
    );
    const anim = reticleAnimRef.current;
    anim.onfinish = () => {
      if (reticleAnimRef.current === anim) {
        reticle.style.transform = targetTransform;
        anim.cancel();
        reticleAnimRef.current = null;
      }
    };
  }, []);

  const slideLabel = useCallback((el: HTMLElement | null, nextText: string, instant: boolean) => {
    if (!el) return;
    el.getAnimations().forEach((a) => a.cancel());
    if (instant || reducedRef.current) {
      el.textContent = nextText;
      el.style.transform = '';
      el.style.opacity = '';
      return;
    }
    const outAnim = el.animate(
      [
        { transform: 'translateY(0%)', opacity: 1 },
        { transform: 'translateY(-100%)', opacity: 0 },
      ],
      {
        duration: 260,
        easing: 'ease-in',
        fill: 'forwards',
      }
    );
    outAnim.onfinish = () => {
      el.textContent = nextText;
      outAnim.cancel();
      const inAnim = el.animate(
        [
          { transform: 'translateY(100%)', opacity: 0 },
          { transform: 'translateY(0%)', opacity: 1 },
        ],
        {
          duration: 420,
          easing: 'cubic-bezier(.22,1,.36,1)',
          fill: 'forwards',
        }
      );
      inAnim.onfinish = () => {
        el.style.transform = '';
        el.style.opacity = '';
        inAnim.cancel();
      };
    };
  }, []);

  const swapGiantName = useCallback(
    (modelName: string, instant: boolean) => {
      const container = giantRef.current;
      if (!container) return;
      const token = ++nameTokenRef.current;

      if (instant || reducedRef.current) {
        buildGiantLines(container, modelName, false);
        updateGiantScale(modelName);
        return;
      }

      const oldLetters = Array.from(container.querySelectorAll<HTMLElement>('.ch'));
      if (oldLetters.length === 0) {
        const nextLetters = buildGiantLines(container, modelName, true);
        updateGiantScale(modelName);
        nextLetters.forEach((el, k) => {
          const anim = el.animate(
            [{ transform: 'translateY(105%)' }, { transform: 'translateY(0%)' }],
            {
              duration: 820,
              delay: k * 34,
              easing: 'cubic-bezier(.16,1,.3,1)',
              fill: 'forwards',
            }
          );
          anim.onfinish = () => {
            if (nameTokenRef.current === token) {
              el.style.transform = '';
              anim.cancel();
            }
          };
        });
        return;
      }

      let finished = 0;
      const total = oldLetters.length;
      oldLetters.forEach((el, k) => {
        const curT = getComputedStyle(el).transform;
        el.getAnimations().forEach((a) => a.cancel());
        const anim = el.animate(
          [
            { transform: curT === 'none' ? 'translateY(0%)' : curT },
            { transform: 'translateY(105%)' },
          ],
          {
            duration: 320,
            delay: k * 16,
            easing: 'cubic-bezier(.5,0,.75,0)',
            fill: 'forwards',
          }
        );
        anim.onfinish = () => {
          finished += 1;
          if (finished === total && nameTokenRef.current === token) {
            const nextLetters = buildGiantLines(container, modelName, true);
            updateGiantScale(modelName);
            nextLetters.forEach((nel, nk) => {
              const up = nel.animate(
                [{ transform: 'translateY(105%)' }, { transform: 'translateY(0%)' }],
                {
                  duration: 820,
                  delay: nk * 34,
                  easing: 'cubic-bezier(.16,1,.3,1)',
                  fill: 'forwards',
                }
              );
              up.onfinish = () => {
                if (nameTokenRef.current === token) {
                  nel.style.transform = '';
                  up.cancel();
                }
              };
            });
          }
        };
      });
    },
    [updateGiantScale]
  );

  const go = useCallback(
    (targetIdx: number, opts?: { fromAutoplay?: boolean; immediate?: boolean }) => {
      const clamped = Math.max(0, Math.min(COLOURWAYS.length - 1, targetIdx));
      if (!opts?.fromAutoplay) {
        stopAutoplay();
      }
      if (clamped === curRef.current && !opts?.immediate) {
        return;
      }
      if (busyRef.current && !opts?.immediate) {
        queuedIdxRef.current = clamped;
        return;
      }

      const prevIdx = curRef.current;
      const dir = clamped >= prevIdx ? 1 : -1;
      const nextShoe = COLOURWAYS[clamped];
      const instant = Boolean(opts?.immediate) || reducedRef.current;

      curRef.current = clamped;
      setActiveIdx(clamped);
      document.title = `${nextShoe.model} — Sneakers`;

      applyTheme(nextShoe, instant);

      if (avatarImgRef.current) {
        avatarImgRef.current.style.filter = nextShoe.filter;
      }

      slideLabel(prodNumRef.current, nextShoe.num, instant);
      slideLabel(prodModelRef.current, nextShoe.model, instant);
      slideLabel(prodColourRef.current, nextShoe.colourway.toUpperCase(), instant);

      swapGiantName(nextShoe.model, instant);
      syncRailAndReticle(clamped, !instant);

      // Shoe transition: vertical out (380ms) -> in (820ms, delayed 380ms), zero overlap
      const oldEl = shoeLayerRefs.current[prevIdx];
      const newEl = shoeLayerRefs.current[clamped];

      const prevOldAnim = shoeAnimsRef.current.get(prevIdx);
      if (prevOldAnim) prevOldAnim.cancel();
      const prevNewAnim = shoeAnimsRef.current.get(clamped);
      if (prevNewAnim) prevNewAnim.cancel();

      if (instant) {
        shoeLayerRefs.current.forEach((layer, idx) => {
          if (!layer) return;
          layer.style.opacity = idx === clamped ? '1' : '0';
          layer.style.transform = '';
          layer.classList.toggle('active', idx === clamped);
        });
        busyRef.current = false;
        queuedIdxRef.current = null;
        return;
      }

      busyRef.current = true;

      if (oldEl && prevIdx !== clamped) {
        oldEl.style.opacity = '1';
        const outAnim = oldEl.animate(
          [
            { transform: 'translateY(0%) rotate(0deg)', opacity: 1 },
            { transform: `translateY(${-dir * 34}%) rotate(${-dir * 7}deg)`, opacity: 0 },
          ],
          {
            duration: 380,
            easing: 'cubic-bezier(.45,0,.55,1)',
            fill: 'forwards',
          }
        );
        shoeAnimsRef.current.set(prevIdx, outAnim);
        outAnim.onfinish = () => {
          oldEl.classList.remove('active');
          oldEl.style.opacity = '0';
          oldEl.style.transform = '';
          outAnim.cancel();
          if (shoeAnimsRef.current.get(prevIdx) === outAnim) {
            shoeAnimsRef.current.delete(prevIdx);
          }
        };
      }

      if (newEl) {
        newEl.style.opacity = '0';
        newEl.style.transform = `translateY(${dir * 34}%) rotate(${dir * 7}deg)`;
        newEl.classList.add('active');
        const inAnim = newEl.animate(
          [
            { transform: `translateY(${dir * 34}%) rotate(${dir * 7}deg)`, opacity: 0 },
            { transform: 'translateY(0%) rotate(0deg)', opacity: 1 },
          ],
          {
            duration: 820,
            delay: 380,
            easing: 'cubic-bezier(.22,1,.36,1)',
            fill: 'forwards',
          }
        );
        shoeAnimsRef.current.set(clamped, inAnim);
        inAnim.onfinish = () => {
          newEl.style.opacity = '1';
          newEl.style.transform = '';
          inAnim.cancel();
          if (shoeAnimsRef.current.get(clamped) === inAnim) {
            shoeAnimsRef.current.delete(clamped);
          }
          busyRef.current = false;
          if (queuedIdxRef.current !== null && queuedIdxRef.current !== curRef.current) {
            const nextQueued = queuedIdxRef.current;
            queuedIdxRef.current = null;
            goFnRef.current(nextQueued);
          } else {
            queuedIdxRef.current = null;
          }
        };
      } else {
        busyRef.current = false;
      }

      // Shadow dip to 35% opacity and back over 1100ms
      const shadowEl = shadowRef.current;
      if (shadowEl) {
        shadowEl.animate(
          [
            { opacity: 1 },
            { opacity: 0.35, offset: 0.38 },
            { opacity: 1 },
          ],
          {
            duration: 1100,
            easing: 'cubic-bezier(.45,0,.25,1)',
          }
        );
      }
    },
    [slideLabel, stopAutoplay, swapGiantName, syncRailAndReticle]
  );

  goFnRef.current = go;

  const triggerAddToBag = useCallback(() => {
    stopAutoplay();
    const shoe = COLOURWAYS[curRef.current];
    const shoeWrap = shoeWrapRef.current;
    const bagKey = bagKeyRef.current;
    const badge = badgeRef.current;
    const fillEl = shotFillRef.current;

    const commitBagLanding = () => {
      const nextCount = bagCountRef.current + 1;
      bagCountRef.current = nextCount;
      setBagCount(nextCount);

      if (badge) {
        if (reducedRef.current) {
          badge.style.transform = 'scale(1)';
        } else {
          badge.animate(
            [
              { transform: 'scale(0)' },
              { transform: 'scale(1.35)', offset: 0.55 },
              { transform: 'scale(1)' },
            ],
            {
              duration: 480,
              easing: 'cubic-bezier(.22,1,.36,1)',
              fill: 'forwards',
            }
          );
        }
      }

      if (bagKey && !reducedRef.current) {
        bagKey.animate(
          [
            { transform: 'scale(1, 1)' },
            { transform: 'scale(1.28, 0.8)', offset: 0.28 },
            { transform: 'scale(0.9, 1.1)', offset: 0.65 },
            { transform: 'scale(1, 1)' },
          ],
          {
            duration: 520,
            easing: 'ease-out',
          }
        );
      }

      if (!freeShipRef.current) {
        freeShipRef.current = true;
        setFreeShipUnlocked(true);
        if (fillEl) {
          fillEl.style.width = '100%';
        }
        const target = Math.min(BAG_FREE_SHIP, BAG_START_SUBTOTAL + SHOE_PRICE);
        if (reducedRef.current) {
          setSubtotal(target);
        } else {
          const startAt = performance.now();
          const dur = 900;
          const tick = (now: number) => {
            const p = Math.min(1, (now - startAt) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            setSubtotal(Math.round(BAG_START_SUBTOTAL + (target - BAG_START_SUBTOTAL) * eased));
            if (p < 1) {
              requestAnimationFrame(tick);
            }
          };
          requestAnimationFrame(tick);
        }
      }
    };

    if (reducedRef.current || !shoeWrap || !bagKey) {
      commitBagLanding();
      return;
    }

    const wrapRect = shoeWrap.getBoundingClientRect();
    const keyRect = bagKey.getBoundingClientRect();

    const startX = wrapRect.left;
    const startY = wrapRect.top;
    const endX = keyRect.left + keyRect.width / 2 - wrapRect.width / 2;
    const endY = keyRect.top + keyRect.height / 2 - wrapRect.height / 2;
    const ctrlX = (startX + endX) / 2 + (endX - startX) * 0.1;
    const ctrlY = Math.min(startY, endY) - 160;

    const flyer = document.createElement('div');
    flyer.className = 'flyer';
    flyer.style.left = '0px';
    flyer.style.top = '0px';
    flyer.style.width = `${wrapRect.width}px`;
    flyer.style.height = `${wrapRect.height}px`;

    const ar = shoeArRef.current;
    const boxAr = getBoxAr(ar);
    const fitBox = document.createElement('div');
    fitBox.className = 'shoe-box';
    fitBox.style.position = 'absolute';
    fitBox.style.overflow = 'hidden';
    fitBox.style.filter = 'none';
    const fitStyle = getStageFitStyle(ar, boxAr);
    Object.assign(fitBox.style, fitStyle);

    const img = document.createElement('img');
    img.src = shoe.src;
    img.alt = '';
    img.draggable = false;
    const imgStyle = getBboxImgStyle(shoe.bbox);
    Object.assign(img.style, {
      position: 'absolute',
      maxWidth: 'none',
      maxHeight: 'none',
      display: 'block',
      filter: shoe.filter,
      ...imgStyle,
    });

    fitBox.appendChild(img);
    flyer.appendChild(fitBox);
    document.body.appendChild(flyer);

    const keyframes: Keyframe[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const omt = 1 - t;
      const x = omt * omt * startX + 2 * omt * t * ctrlX + t * t * endX;
      const y = omt * omt * startY + 2 * omt * t * ctrlY + t * t * endY;
      const sc = 1 - 0.9 * t;
      const rot = -18 * t;
      const op = t <= 0.92 ? 1 : Math.max(0, 1 - (t - 0.92) / 0.08);
      keyframes.push({
        transform: `translate3d(${x}px, ${y}px, 0) scale(${sc}) rotate(${rot}deg)`,
        opacity: op,
      });
    }

    const anim = flyer.animate(keyframes, {
      duration: 950,
      easing: 'cubic-bezier(.45,0,.35,1)',
      fill: 'forwards',
    });
    anim.onfinish = () => {
      flyer.remove();
      commitBagLanding();
    };
  }, [stopAutoplay]);

  addToBagFnRef.current = triggerAddToBag;

  const toggleWishlist = useCallback(
    (idx: number) => {
      stopAutoplay();
      setWishlist((prev) =>
        prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
      );
    },
    [stopAutoplay]
  );

  // Boot: measure image aspect ratio, build initial giant text, run WAAPI load intro
  useEffect(() => {
    reducedRef.current = prefersReducedMotion();
    const startShoe = COLOURWAYS[START_INDEX];
    applyTheme(startShoe, true);
    document.title = `${startShoe.model} — Sneakers`;

    const container = giantRef.current;
    if (container) {
      buildGiantLines(container, startShoe.model, !reducedRef.current);
    }

    let cancelled = false;
    let introStarted = false;

    const startIntro = () => {
      if (cancelled || introStarted) return;
      introStarted = true;

      updateGiantScale(startShoe.model);
      syncRailAndReticle(START_INDEX, false);

      const stage = stageRef.current;
      if (!stage) return;

      if (reducedRef.current) {
        stage.classList.remove('pre');
        if (giantRef.current) {
          giantRef.current.querySelectorAll<HTMLElement>('.ch').forEach((el) => {
            el.style.transform = '';
          });
        }
        introDoneRef.current = true;
        return;
      }

      stage.classList.remove('pre');
      const mobile = isSmallLayout();
      const anims: Animation[] = [];

      // Letters
      if (giantRef.current) {
        const letters = Array.from(giantRef.current.querySelectorAll<HTMLElement>('.ch'));
        letters.forEach((el, k) => {
          el.style.transform = '';
          anims.push(
            el.animate(
              [{ transform: 'translateY(105%)' }, { transform: 'translateY(0%)' }],
              {
                duration: 1000,
                delay: 120 + k * 45,
                easing: 'cubic-bezier(.16,1,.3,1)',
                fill: 'backwards',
              }
            )
          );
        });
      }

      // Podium rise 60u and fade in (old ball timing: 1300ms, delay 150ms)
      if (podiumRef.current) {
        const baseT = mobile ? 'translateX(-50%)' : 'translate(-50%, -50%)';
        anims.push(
          podiumRef.current.animate(
            [
              { opacity: 0, transform: `${baseT} translateY(calc(60 * var(--u)))` },
              { opacity: 1, transform: `${baseT} translateY(0)` },
            ],
            {
              duration: 1300,
              delay: 150,
              easing: 'cubic-bezier(.22,1,.36,1)',
              fill: 'backwards',
            }
          )
        );
      }

      // Shoe drop & settle
      const activeShoeEl = shoeLayerRefs.current[START_INDEX];
      if (activeShoeEl) {
        anims.push(
          activeShoeEl.animate(
            [
              { opacity: 0, transform: 'translateY(-14%) scale(.94) rotate(-4deg)' },
              { opacity: 1, offset: 0.35 },
              { opacity: 1, transform: 'translateY(1.2%) scale(1.005) rotate(.4deg)', offset: 0.72 },
              { opacity: 1, transform: 'translateY(0%) scale(1) rotate(0deg)' },
            ],
            {
              duration: 1500,
              delay: 380,
              easing: 'cubic-bezier(.33,1,.68,1)',
              fill: 'backwards',
            }
          )
        );
      }

      // Shadow
      if (shadowRef.current) {
        const baseT = mobile ? 'translateX(-50%)' : 'translate(-50%, -50%)';
        anims.push(
          shadowRef.current.animate(
            [
              { opacity: 0, transform: `${baseT} scale(.5, .6)` },
              { opacity: 1, transform: `${baseT} scale(1, 1)` },
            ],
            {
              duration: 1300,
              delay: 520,
              easing: 'cubic-bezier(.22,1,.36,1)',
              fill: 'backwards',
            }
          )
        );
      }

      const fadeUp = (el: HTMLElement | null, delay: number, dist = 14) => {
        if (!el) return;
        anims.push(
          el.animate(
            [
              { opacity: 0, transform: `translateY(calc(${dist} * var(--u)))` },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            {
              duration: 800,
              delay,
              easing: 'cubic-bezier(.22,1,.36,1)',
              fill: 'backwards',
            }
          )
        );
      };

      fadeUp(acctRef.current, 650, 14);
      fadeUp(prodRef.current, 650, 14);
      if (wordmarkRef.current) {
        const baseT = mobile ? '' : 'translate(-50%, -50%) ';
        anims.push(
          wordmarkRef.current.animate(
            [
              { opacity: 0, transform: `${baseT}translateY(calc(14 * var(--u)))` },
              { opacity: 1, transform: `${baseT}translateY(0)` },
            ],
            {
              duration: 800,
              delay: 720,
              easing: 'cubic-bezier(.22,1,.36,1)',
              fill: 'backwards',
            }
          )
        );
      }
      featCardRefs.current.forEach((card, k) => fadeUp(card, 800 + k * 90, 12));
      fadeUp(descRef.current, 1000, 14);
      fadeUp(shipRef.current, 1080, 14);
      actRefs.current.forEach((act, k) => fadeUp(act, 1120 + k * 70, 10));

      // Arrows & thumbnails pop in
      const popItems: Array<{ el: HTMLElement | null; selected?: boolean }> = [
        { el: arrowPrevRef.current },
        ...thumbRefs.current.map((el, i) => ({ el, selected: i === START_INDEX })),
        { el: arrowNextRef.current },
      ];
      popItems.forEach((item, k) => {
        if (!item.el) return;
        const shift = item.selected
          ? mobile
            ? 'translateY(calc(-12 * var(--u)))'
            : 'translateX(calc(-20 * var(--u)))'
          : 'translate(0, 0)';
        anims.push(
          item.el.animate(
            [
              { opacity: 0, transform: `${shift} scale(.55)` },
              { opacity: 1, transform: `${shift} scale(1)` },
            ],
            {
              duration: 700,
              delay: 760 + k * 55,
              easing: 'cubic-bezier(.34,1.56,.64,1)',
              fill: 'backwards',
            }
          )
        );
      });

      // Target lock clip reveal
      if (reticleRef.current) {
        anims.push(
          reticleRef.current.animate(
            [
              { opacity: 0, clipPath: 'inset(60% 0 0 0 round 999px)' },
              { opacity: 1, clipPath: 'inset(0% 0 0 0 round 999px)' },
            ],
            {
              duration: 700,
              delay: 980,
              easing: 'cubic-bezier(.22,1,.36,1)',
              fill: 'backwards',
            }
          )
        );
      }

      Promise.allSettled(anims.map((a) => a.finished)).then(() => {
        if (cancelled) return;
        introDoneRef.current = true;
        floatActiveRef.current = true;
        if (!autoplayStoppedRef.current && !reducedRef.current) {
          autoplayTimerRef.current = window.setInterval(() => {
            if (autoplayStoppedRef.current || modalOpenRef.current) return;
            const next = (curRef.current + 1) % COLOURWAYS.length;
            goFnRef.current(next, { fromAutoplay: true });
          }, AUTOPLAY_INTERVAL_MS);
        }
      });
    };

    const imgPromise = new Promise<void>((resolve) => {
      const img = new Image();
      img.src = '/shoe.png';
      img
        .decode()
        .then(() => {
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            const ar = img.naturalWidth / img.naturalHeight;
            shoeArRef.current = ar;
            setShoeAr(ar);
            document.documentElement.style.setProperty('--boxAr', getBoxAr(ar).toFixed(4));
          }
          resolve();
        })
        .catch(() => resolve());
    });

    const fontPromise = document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve();
    const capTimer = window.setTimeout(startIntro, 2500);
    const failTimer = window.setTimeout(startIntro, 4000);

    Promise.all([fontPromise, imgPromise]).then(() => {
      if (!cancelled) {
        startIntro();
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(capTimer);
      window.clearTimeout(failTimer);
      stopAutoplay();
    };
  }, [stopAutoplay, syncRailAndReticle, updateGiantScale]);

  // Resize listener to recompute --gk, reticle, and rail
  useEffect(() => {
    const onResize = () => {
      updateGiantScale(COLOURWAYS[curRef.current].model);
      syncRailAndReticle(curRef.current, false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [syncRailAndReticle, updateGiantScale]);

  // Single rAF loop for hover parallax + idle float
  useEffect(() => {
    if (reducedRef.current) return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    let tx = 0;
    let ty = 0;
    let mx = 0;
    let my = 0;
    let rafId = 0;
    const t0 = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || isSmallLayout()) return;
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onPointerLeave = () => {
      tx = 0;
      ty = 0;
    };

    if (finePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    const pxNodes = Array.from(document.querySelectorAll<HTMLElement>('.px'));

    const loop = (now: number) => {
      const mobile = isSmallLayout();
      if (!mobile && finePointer) {
        mx += (tx - mx) * 0.07;
        my += (ty - my) * 0.07;
      } else {
        mx += (0 - mx) * 0.07;
        my += (0 - my) * 0.07;
      }

      if (!mobile) {
        for (const el of pxNodes) {
          const d = parseFloat(el.dataset.d || '0');
          el.style.translate = `calc(${(-mx * d).toFixed(4)} * var(--u)) calc(${(-my * d * 0.6).toFixed(4)} * var(--u))`;
        }
      }

      const bob = floatActiveRef.current ? Math.sin(((now - t0) * Math.PI * 2) / 4200) : 0;

      if (shoeFloatRef.current) {
        const tiltX = mobile ? 0 : mx * 8;
        const rotY = mobile ? 0 : mx * 9;
        const rotX = mobile ? 0 : -my * 5;
        shoeFloatRef.current.style.transform = `translate3d(calc(${tiltX.toFixed(4)} * var(--u)), calc(${(bob * -7).toFixed(4)} * var(--u)), 0) rotateY(${rotY.toFixed(3)}deg) rotateX(${rotX.toFixed(3)}deg)`;
      }

      if (shadowRef.current && introDoneRef.current) {
        const s = 1 + bob * 0.05;
        shadowRef.current.style.scale = `${s.toFixed(4)} 1`;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      if (finePointer) {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerleave', onPointerLeave);
      }
    };
  }, []);

  // Desktop wheel impulse/sustained stepping, keyboard, and touch swipe
  useEffect(() => {
    const requestStep = (dir: number) => {
      const ws = wheelStateRef.current;
      const now = performance.now();
      const elapsed = now - ws.lastStepAt;

      if (elapsed >= WHEEL_COOLDOWN_MS) {
        ws.lastStepAt = now;
        ws.queuedDir = 0;
        if (ws.timer !== null) {
          window.clearTimeout(ws.timer);
          ws.timer = null;
        }
        const next = Math.max(0, Math.min(COLOURWAYS.length - 1, curRef.current + dir));
        if (next !== curRef.current) {
          goFnRef.current(next);
        }
      } else {
        ws.queuedDir = dir;
        if (ws.timer === null) {
          ws.timer = window.setTimeout(() => {
            ws.timer = null;
            const qDir = ws.queuedDir;
            ws.queuedDir = 0;
            if (qDir !== 0) {
              ws.lastStepAt = performance.now();
              const next = Math.max(0, Math.min(COLOURWAYS.length - 1, curRef.current + qDir));
              if (next !== curRef.current) {
                goFnRef.current(next);
              }
            }
          }, WHEEL_COOLDOWN_MS - elapsed);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (isSmallLayout() || modalOpenRef.current) return;
      e.preventDefault();
      stopAutoplay();

      const scale = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dy = e.deltaY * scale;
      const dx = e.deltaX * scale;
      const chosen = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      const abs = Math.abs(chosen);
      const dir = Math.sign(chosen);
      if (abs === 0 || dir === 0) return;

      const ws = wheelStateRef.current;
      const now = performance.now();

      if (now - ws.lastTime > 180 || dir !== ws.lastDir) {
        ws.history = [];
        ws.prevAbs = null;
        ws.armed = true;
      }

      if (ws.prevAbs !== null && abs < ws.prevAbs * 0.97) {
        ws.armed = true;
      }

      const last4 = ws.history.slice(-4);
      const avg = last4.length > 0 ? last4.reduce((a, b) => a + b, 0) / last4.length : 0;

      const impulse = ws.armed && (ws.history.length === 0 || abs > avg * 1.35 + 2);
      const sustained =
        ws.history.length >= 2 &&
        abs >= avg * 0.98 &&
        abs >= 8 &&
        now - ws.lastStepAt >= WHEEL_COOLDOWN_MS;

      ws.history.push(abs);
      if (ws.history.length > 12) ws.history.shift();
      ws.prevAbs = abs;
      ws.lastTime = now;
      ws.lastDir = dir;

      if (impulse) {
        ws.armed = false;
        requestStep(dir);
      } else if (sustained) {
        requestStep(dir);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalOpenRef.current) {
        setModalOpen(null);
        return;
      }
      if (modalOpenRef.current) return;

      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stopAutoplay();
        goFnRef.current(Math.max(0, curRef.current - 1));
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stopAutoplay();
        goFnRef.current(Math.min(COLOURWAYS.length - 1, curRef.current + 1));
      } else if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        addToBagFnRef.current();
      } else if (e.key === 'x' || e.key === 'X') {
        e.preventDefault();
        stopAutoplay();
        setModalOpen('size');
      } else if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        stopAutoplay();
        setModalOpen('wish');
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (modalOpenRef.current) return;
      const t = e.touches[0];
      touchStartRef.current = { x: t.clientX, y: t.clientY };
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!touchStartRef.current || modalOpenRef.current) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStartRef.current.x;
      const dy = t.clientY - touchStartRef.current.y;
      touchStartRef.current = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        stopAutoplay();
        const dir = dx < 0 ? 1 : -1;
        goFnRef.current(Math.max(0, Math.min(COLOURWAYS.length - 1, curRef.current + dir)));
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    const wsSnapshot = wheelStateRef.current;
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      if (wsSnapshot.timer !== null) {
        window.clearTimeout(wsSnapshot.timer);
      }
    };
  }, [stopAutoplay]);

  const boxAr = getBoxAr(shoeAr);
  const stageFitStyle = getStageFitStyle(shoeAr, boxAr);
  const currentShoe = COLOURWAYS[activeIdx];
  const isCurrentWishlisted = wishlist.includes(activeIdx);

  return (
    <>
      <div className="giant-ruler" ref={rulerRef} aria-hidden="true" />

      <main className="stage pre" ref={stageRef} aria-label="Cosmic Unity Studio Court sneaker selector">
        {/* Top bar wrapper (passthrough on desktop, single row on mobile) */}
        <div className="top-mobile-row">
          {/* 2. Wordmark "SNEAKERS" */}
          <div className="wordmark anton c" ref={wordmarkRef}>
            SNEAKERS
          </div>

          {/* 3. Account */}
          <header className="acct tr px" data-d="8" ref={acctRef}>
            <div className="acct-meta">
              <span className="acct-lbl">Member points</span>
              <span className="acct-pts">2,230</span>
            </div>
            <span className="gold-tag">GOLD</span>
            <div className="acct-avatar-ring">
              <div className="acct-avatar">
                <div className="fit" style={{ paddingTop: `${100 / shoeAr}%` }}>
                  <img
                    ref={avatarImgRef}
                    src={currentShoe.src}
                    alt=""
                    referrerPolicy="no-referrer"
                    style={{
                      ...getBboxImgStyle(currentShoe.bbox),
                      filter: currentShoe.filter,
                    }}
                  />
                </div>
              </div>
            </div>
          </header>
        </div>

        {/* 1. Head row (.prod.tl) */}
        <div className="prod tl px" data-d="8" ref={prodRef}>
          <div className="prod-num-wrap">
            <span className="mask-slide">
              <span className="prod-num anton" ref={prodNumRef}>
                {COLOURWAYS[START_INDEX].num}
              </span>
            </span>
          </div>
          <span className="prod-divider" aria-hidden="true" />
          <div className="prod-head-text">
            <div className="prod-model">
              <span className="mask-slide">
                <span ref={prodModelRef}>{COLOURWAYS[START_INDEX].model}</span>
              </span>
            </div>
            <div className="prod-sub">
              <span>HOOPS ·&nbsp;</span>
              <span className="mask-slide">
                <span ref={prodColourRef}>
                  {COLOURWAYS[START_INDEX].colourway.toUpperCase()}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Hero box (passthrough on desktop, 380u box on mobile) */}
        <div className="hero-box">
          {/* 4. Giant stacked name */}
          <h1 className="giant anton tl px" data-d="14" ref={giantRef} aria-label={currentShoe.model} />

          {/* 5. Stone podium */}
          <div className="podium c px" data-d="10" ref={podiumRef} aria-hidden="true">
            <img
              src="/assets/aistudio/podium_2aa14fb9.png"
              alt=""
              draggable={false}
              referrerPolicy="no-referrer"
            />
          </div>

          {/* 6. Contact shadow on podium top surface */}
          <div className="shoe-shadow c" ref={shadowRef} aria-hidden="true" />

          {/* 7. Shoe stage (12 stacked layers) */}
          <div className="shoeWrap c" ref={shoeWrapRef} aria-hidden="true">
            <div className="shoeFloat" ref={shoeFloatRef}>
              {COLOURWAYS.map((shoe, idx) => (
                <div
                  key={shoe.num}
                  className={`shoe ${idx === START_INDEX ? 'active' : ''}`}
                  ref={(el) => {
                    shoeLayerRefs.current[idx] = el;
                  }}
                >
                  <div className="shoe-box" style={stageFitStyle}>
                    <img
                      src={shoe.src}
                      alt={idx === activeIdx ? `${shoe.model} in ${shoe.colourway}` : ''}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      style={{
                        position: 'absolute',
                        maxWidth: 'none',
                        maxHeight: 'none',
                        display: 'block',
                        ...getBboxImgStyle(shoe.bbox),
                        filter: shoe.filter,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 8. Vertical Selector (.sel.c) — horizontal on mobile */}
        <nav className="sel c px" data-d="5" aria-label="Choose colourway">
          <button
            type="button"
            className="arrow"
            ref={arrowPrevRef}
            aria-label="Previous colourway"
            disabled={activeIdx === 0}
            onClick={() => go(activeIdx - 1)}
          >
            <span className="icon-desktop"><ChevronUpIcon /></span>
            <span className="icon-mobile"><ChevronLeftIcon /></span>
          </button>

          <div className="rail" ref={railRef}>
            <div className="track" ref={trackRef}>
              {/* Thin accent ring sliding with the selected thumbnail */}
              <div className="reticle" ref={reticleRef} aria-hidden="true" />

              {COLOURWAYS.map((shoe, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={shoe.num}
                    type="button"
                    className={`thumb ${isActive ? 'is-active' : ''}`}
                    ref={(el) => {
                      thumbRefs.current[idx] = el;
                    }}
                    aria-label={`${shoe.model} — ${shoe.colourway}`}
                    aria-pressed={isActive}
                    onClick={() => go(idx)}
                  >
                    {shoe.isNew && <span className="thumb-dot" aria-hidden="true" />}
                    <div className="disc">
                      <div className="thumb-shoe">
                        <div className="fit" style={{ paddingTop: `${100 / shoeAr}%` }}>
                          <img
                            src={shoe.src}
                            alt=""
                            draggable={false}
                            referrerPolicy="no-referrer"
                            style={{
                              ...getBboxImgStyle(shoe.bbox),
                              filter: shoe.filter,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            className="arrow"
            ref={arrowNextRef}
            aria-label="Next colourway"
            disabled={activeIdx === COLOURWAYS.length - 1}
            onClick={() => go(activeIdx + 1)}
          >
            <span className="icon-desktop"><ChevronDownIcon /></span>
            <span className="icon-mobile"><ChevronRightIcon /></span>
          </button>
        </nav>

        {/* 9. Description */}
        <div className="desc tl px" data-d="6" ref={descRef}>
          <p>Textured woven upper on a sculpted, cushioned sole.</p>
          <p>Built for quick cuts, hard landings and long games.</p>
        </div>

        {/* 10. Features */}
        <div className="feat tl px" data-d="6">
          <div
            className="feat-card"
            ref={(el) => {
              featCardRefs.current[0] = el;
            }}
          >
            <div className="feat-icon-wrap"><CloudIcon /></div>
            <div className="feat-text">
              <span className="feat-title">Cushioned sole</span>
              <span className="feat-sub">CUSHION</span>
            </div>
          </div>

          <div
            className="feat-card"
            ref={(el) => {
              featCardRefs.current[1] = el;
            }}
          >
            <div className="feat-icon-wrap"><KnitDotsIcon /></div>
            <div className="feat-text">
              <span className="feat-title">Woven upper</span>
              <span className="feat-sub">UPPER</span>
            </div>
          </div>

          <div
            className="feat-card"
            ref={(el) => {
              featCardRefs.current[2] = el;
            }}
          >
            <div className="feat-icon-wrap"><LeafIcon /></div>
            <div className="feat-text">
              <span className="feat-title">Recycled build</span>
              <span className="feat-sub">ECO</span>
            </div>
          </div>
        </div>

        {/* 11. Shipping shot meter */}
        <div className="ship bl px" data-d="6" ref={shipRef}>
          <div className="ship-top">
            <div className="ship-note">
              <TruckIcon />
              <span>{freeShipUnlocked ? 'you ship free' : 'free shipping'}</span>
            </div>
            <div className="ship-amount">
              <span>${subtotal} / </span>
              <span className="ship-goal">${BAG_FREE_SHIP}</span>
            </div>
          </div>
          <div className="shot-meter">
            <div className="shot-fill" ref={shotFillRef} />
          </div>
        </div>

        {/* 12. Actions */}
        <div className="actions-row">
          <button
            type="button"
            className="act act-size bl px"
            data-d="6"
            ref={(el) => {
              actRefs.current[0] = el;
            }}
            onClick={() => {
              stopAutoplay();
              setModalOpen('size');
            }}
          >
            <span className="key">X</span>
            <span>Size guide</span>
          </button>

          <button
            type="button"
            className="act act-wish bl px"
            data-d="6"
            ref={(el) => {
              actRefs.current[1] = el;
            }}
            onClick={() => {
              stopAutoplay();
              setModalOpen('wish');
            }}
          >
            <span className="key">Y</span>
            <span>
              Wishlist
              {wishlist.length > 0 && <HeartIcon filled={isCurrentWishlisted} />}
            </span>
          </button>

          <button
            type="button"
            className="act act-bag br px"
            data-d="6"
            ref={(el) => {
              actRefs.current[2] = el;
            }}
            onClick={triggerAddToBag}
          >
            <span className="key" ref={bagKeyRef}>
              B
              <span className="badge" ref={badgeRef} aria-live="polite">
                {bagCount}
              </span>
            </span>
            <span>
              Add to bag<span className="bag-price">&nbsp;&nbsp;${SHOE_PRICE}</span>
            </span>
          </button>
        </div>
      </main>

      {/* Size Guide Modal (X) */}
      {modalOpen === 'size' && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Size guide"
          onClick={() => setModalOpen(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2 className="modal-title">Size guide — {currentShoe.model}</h2>
              <button
                type="button"
                className="modal-close"
                aria-label="Close size guide"
                onClick={() => setModalOpen(null)}
              >
                <CloseIcon />
              </button>
            </div>
            <table className="size-table">
              <thead>
                <tr>
                  <th>US</th>
                  <th>UK</th>
                  <th>EU</th>
                  <th>CM</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_CHART.map((row) => (
                  <tr
                    key={row.us}
                    className={selectedSize === row.us ? 'is-picked' : ''}
                    onClick={() => setSelectedSize(row.us)}
                  >
                    <td>{row.us}</td>
                    <td>{row.uk}</td>
                    <td>{row.eu}</td>
                    <td>{row.cm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Wishlist Modal (Y) */}
      {modalOpen === 'wish' && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Wishlist"
          onClick={() => setModalOpen(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2 className="modal-title">Wishlist ({wishlist.length})</h2>
              <button
                type="button"
                className="modal-close"
                aria-label="Close wishlist"
                onClick={() => setModalOpen(null)}
              >
                <CloseIcon />
              </button>
            </div>

            <div className="wish-list">
              <div className="wish-item">
                <div className="wish-item-thumb">
                  <div className="fit" style={{ paddingTop: `${100 / shoeAr}%` }}>
                    <img
                      src={currentShoe.src}
                      alt={currentShoe.model}
                      referrerPolicy="no-referrer"
                      style={{
                        ...getBboxImgStyle(currentShoe.bbox),
                        filter: currentShoe.filter,
                      }}
                    />
                  </div>
                </div>
                <div className="wish-item-meta">
                  <div className="wish-item-name">{currentShoe.model}</div>
                  <div className="wish-item-sub">
                    {currentShoe.num} · {currentShoe.colourway} · US {selectedSize}
                  </div>
                </div>
                <button
                  type="button"
                  className={isCurrentWishlisted ? 'wish-item-remove' : 'wish-item-btn'}
                  onClick={() => toggleWishlist(activeIdx)}
                >
                  {isCurrentWishlisted ? 'Saved' : 'Save'}
                </button>
              </div>

              {wishlist
                .filter((idx) => idx !== activeIdx)
                .map((idx) => {
                  const s = COLOURWAYS[idx];
                  return (
                    <div key={s.num} className="wish-item">
                      <div className="wish-item-thumb">
                        <div className="fit" style={{ paddingTop: `${100 / shoeAr}%` }}>
                          <img
                            src={s.src}
                            alt={s.model}
                            referrerPolicy="no-referrer"
                            style={{
                              ...getBboxImgStyle(s.bbox),
                              filter: s.filter,
                            }}
                          />
                        </div>
                      </div>
                      <div className="wish-item-meta">
                        <div className="wish-item-name">{s.model}</div>
                        <div className="wish-item-sub">
                          {s.num} · {s.colourway}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="wish-item-btn"
                        onClick={() => {
                          setModalOpen(null);
                          go(idx);
                        }}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        className="wish-item-remove"
                        onClick={() => toggleWishlist(idx)}
                      >
                        Remove
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
