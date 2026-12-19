import { useEffect, useRef } from 'react';
import { Check, Star, Zap, Clock, Sparkles } from 'lucide-react';

const STICKERS = [
  {
    id: 'ship',
    className: 'float-sticker sticker-ship',
    depth: 22,
    content: (
      <>
        <span className="sticker-dot" style={{ background: 'var(--green)' }}>
          <Check size={12} strokeWidth={3} />
        </span>
        <span>SHIP IT</span>
      </>
    ),
  },
  {
    id: 'focus',
    className: 'float-sticker sticker-focus',
    depth: -18,
    content: (
      <>
        <Zap size={14} strokeWidth={2.5} />
        <span>FOCUS MODE</span>
      </>
    ),
  },
  {
    id: 'due',
    className: 'float-sticker sticker-due',
    depth: 28,
    content: (
      <>
        <Clock size={14} strokeWidth={2.5} />
        <span>DUE 5:00 PM</span>
      </>
    ),
  },
  {
    id: 'done',
    className: 'float-sticker sticker-done',
    depth: -24,
    content: (
      <>
        <Sparkles size={14} strokeWidth={2.5} />
        <span>100% PRIVATE</span>
      </>
    ),
  },
];

const SHAPES = [
  { id: 'circle-blue', className: 'float-shape shape-circle-blue', depth: 16 },
  { id: 'square-yellow', className: 'float-shape shape-square-yellow', depth: -22 },
  { id: 'pill-pink', className: 'float-shape shape-pill-pink', depth: 30 },
  { id: 'diamond-purple', className: 'float-shape shape-diamond-purple', depth: -14 },
  { id: 'ring-green', className: 'float-shape shape-ring-green', depth: 20 },
  {
    id: 'star-coral',
    className: 'float-shape shape-star-coral',
    depth: -26,
    icon: <Star size={26} strokeWidth={2.5} fill="var(--yellow)" />,
  },
];

const MINI_CARDS = [
  { id: 'mc1', className: 'float-minicard minicard-left', depth: 14 },
  { id: 'mc2', className: 'float-minicard minicard-right', depth: -16 },
];

export default function AuthBackground() {
  const layerRefs = useRef([]);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;

    const handlePointerMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetX = nx * 2;
      targetY = ny * 2;
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;

      layerRefs.current.forEach((el) => {
        if (!el) return;
        const depth = Number(el.dataset.depth || 0);
        const tx = (currentX * depth).toFixed(2);
        const ty = (currentY * depth).toFixed(2);
        el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      });

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  let refIndex = 0;
  const setLayerRef = (el) => {
    layerRefs.current[refIndex++] = el;
  };

  const tickerText =
    '★ PERSONAL TO-DO  ★ PRIVATE BY DEFAULT  ★ PLAN IT. DO IT. CHECK IT.  ★ TASKFLOW  ';

  return (
    <div className="auth-bg" aria-hidden="true">
      <div className="auth-bg-grid" />

      {SHAPES.map((shape) => (
        <div
          key={shape.id}
          ref={setLayerRef}
          data-depth={shape.depth}
          className="parallax-layer"
        >
          <div className={shape.className}>{shape.icon || null}</div>
        </div>
      ))}

      {MINI_CARDS.map((card) => (
        <div
          key={card.id}
          ref={setLayerRef}
          data-depth={card.depth}
          className="parallax-layer"
        >
          <div className={card.className}>
            <div className="minicard-row">
              <span className="minicard-check checked" />
              <span className="minicard-bar w-70 done" />
            </div>
            <div className="minicard-row">
              <span className="minicard-check" />
              <span className="minicard-bar w-90" />
            </div>
            <div className="minicard-row">
              <span className="minicard-check" />
              <span className="minicard-bar w-55" />
            </div>
          </div>
        </div>
      ))}

      {STICKERS.map((sticker) => (
        <div
          key={sticker.id}
          ref={setLayerRef}
          data-depth={sticker.depth}
          className="parallax-layer"
        >
          <div className={sticker.className}>{sticker.content}</div>
        </div>
      ))}

      <div className="auth-marquee">
        <div className="auth-marquee-track">
          <span>{tickerText.repeat(4)}</span>
          <span>{tickerText.repeat(4)}</span>
        </div>
      </div>
    </div>
  );
}
