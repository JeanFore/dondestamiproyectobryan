import { useEffect, useRef, useState } from 'react';
import './DeveloperLandingPage.css';
import Lenis from '@studio-freight/lenis';
import { Link } from 'react-router-dom';
import { useAuth } from '@/core/store/auth.slice';
import { ChevronRight, ExternalLink } from 'lucide-react';

/* --- CONTENT MAPPING --- */
const BIG_TEXTS = ["LEGACY", "WEALTH", "FUTURE", "CLAN", "ASSETS", "BUILD", "GROW", "EMPIRE"];

const CARDS_DATA = [
  { title: "THE SEED", id: "STG-01", desc: "Learning basics. Gamified savings & financial literacy. Ages 6-12.", meta: "FOUNDATION", color: "#10b981" },
  { title: "THE BUILDER", id: "STG-02", desc: "Phygital Tools. Applying knowledge in challenges. Ages 13-17.", meta: "ARCHITECTURE", color: "#06b6d4" },
  { title: "THE TYCOON", id: "STG-03", desc: "Managing empires. Real-world trading & asset management.", meta: "EXPANSION", color: "#f59e0b" },
  { title: "SQUADS", id: "FEAT-01", desc: "Multi-User Squads. Parents as LPs, children as active Managers.", meta: "COLLAB", color: "#818cf8" },
  { title: "PROOF", id: "FEAT-02", desc: "Proof of Work. Smart contracts verify education before capital.", meta: "VERIFY", color: "#34d399" },
  { title: "DAO", id: "FEAT-03", desc: "LegacyDAO. Family voting on strategies & charitable allocations.", meta: "GOVERNANCE", color: "#fbbf24" },
  { title: "JOIN US", id: "CTA-00", desc: "Ready to Mint Your Legacy? Spots limited for Alpha Cohort.", meta: "WAITLIST", isCta: true, color: "#22d3ee" }
];

const CONFIG = {
  itemCount: 20,
  starCount: 150,
  zGap: 800,
  camSpeed: 2.5,
};

const loopSize = CONFIG.itemCount * CONFIG.zGap;

// --- CHART DATA GENERATION ---
const CHART_CANDLES = 120; // Enough for a nice history
const generateMarketData = (count: number) => {
  let price = 100;
  const data = [];
  const smaPeriod = 10;

  for (let i = 0; i < count; i++) {
    const volatility = 2; // +/- 2%
    const change = (Math.random() - 0.5) * volatility * 2;
    const open = price;
    const close = open + change;
    const high = Math.max(open, close) + Math.random() * volatility;
    const low = Math.min(open, close) - Math.random() * volatility;

    // update price for next candle
    price = close;

    data.push({ open, close, high, low, sma: 0 });
  }

  // Calculate SMA
  for (let i = 0; i < count; i++) {
    if (i < smaPeriod) {
      data[i].sma = data[i].close; // fallback
      continue;
    }
    const slice = data.slice(i - smaPeriod, i);
    const sum = slice.reduce((a, b) => a + b.close, 0);
    data[i].sma = sum / smaPeriod;
  }

  // Normalize for rendering (0-1 range based on global min/max)
  const allValues = data.flatMap(d => [d.high, d.low]);
  const min = Math.min(...allValues);
  const max = Math.max(...allValues);
  const range = max - min;

  return data.map(d => ({
    ...d,
    nOpen: (d.open - min) / range,
    nClose: (d.close - min) / range,
    nHigh: (d.high - min) / range,
    nLow: (d.low - min) / range,
    nSma: (d.sma - min) / range,
    isBullish: d.close >= d.open
  }));
};

const MARKET_DATA = generateMarketData(CHART_CANDLES);

export default function DeveloperLandingPage() {
  const { token } = useAuth();
  const worldRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const chartPathRef = useRef<SVGPathElement>(null);

  const [hudState, setHudState] = useState({ fps: 60, velocity: 0, coord: 0 });
  const reqRef = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Refs for candle DOM elements
  const candleRefs = useRef<(HTMLDivElement | null)[]>([]);

  const state = useRef({
    scroll: 0,
    velocity: 0,
    targetSpeed: 0,
    mouseX: 0,
    mouseY: 0
  });

  useEffect(() => {
    // --- INIT LENIS ---
    const lenis = new Lenis({
      smoothWheel: true,
      lerp: 0.08,
      orientation: 'vertical',
      gestureOrientation: 'vertical',
    } as any);
    lenisRef.current = lenis;

    lenis.on('scroll', ({ scroll, velocity }: any) => {
      state.current.scroll = scroll;
      state.current.targetSpeed = velocity;
    });

    const handleMouseMove = (e: MouseEvent) => {
      state.current.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      state.current.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      lenis.destroy();
      if (reqRef.current) cancelAnimationFrame(reqRef.current);
    };
  }, []);

  useEffect(() => {
    const world = worldRef.current;
    const viewport = viewportRef.current;
    if (!world || !viewport) return;

    let lastTime = 0;

    const animate = (time: number) => {
      lenisRef.current?.raf(time);

      const delta = time - lastTime;
      lastTime = time;
      const fps = time % 10 < 1 ? Math.round(1000 / (delta || 16)) : hudState.fps;

      state.current.velocity += (state.current.targetSpeed - state.current.velocity) * 0.1;

      if (document.getElementById('fps')) document.getElementById('fps')!.innerText = fps.toString();
      if (document.getElementById('vel-readout')) document.getElementById('vel-readout')!.innerText = Math.abs(state.current.velocity).toFixed(2);
      if (document.getElementById('coord')) document.getElementById('coord')!.innerText = state.current.scroll.toFixed(0);

      // --- CHART ANIMATION ---
      // We want the chart to advance. 
      // Let's assume the full loopSize maps to the full chart. 
      // Visible window is ~50 candles.
      const loopScroll = (state.current.scroll % loopSize + loopSize) % loopSize;
      const progress = loopScroll / loopSize;

      // Index of the "current" candle (rightmost visible)
      // When progress is 0 -> index 0. When progress is 1 -> index MAX.
      const currentIndex = Math.floor(progress * CHART_CANDLES);
      const visibleCount = 60; // Number of candles visible in the container

      // We rendered 'visibleCount' DOM elements.
      // We just need to update their internal style based on MARKET_DATA[dataIndex].

      let svgPathD = "";

      for (let i = 0; i < visibleCount; i++) {
        const el = candleRefs.current[i];
        if (!el) continue;

        // Which data point does this slot represent?
        // Slot 0 is left, Slot Max is right.
        // Rightmost slot (visibleCount-1) should be 'currentIndex'.
        // So slot i represents: currentIndex - (visibleCount - 1) + i
        const dataIndex = currentIndex - (visibleCount - 1) + i;

        if (dataIndex < 0 || dataIndex >= MARKET_DATA.length) {
          el.style.opacity = '0';
          continue;
        }

        const d = MARKET_DATA[dataIndex];
        el.style.opacity = '1';
        el.className = `candle-item ${d.isBullish ? 'candle-bull' : 'candle-bear'}`;

        // Position vertically using nHigh/nLow
        // Height of container ~40px.
        // Top position % = (1 - nHigh) * 100 in typical math, but CSS top starts from 0.
        // Let's say nHigh=1 is top=0%. nLow=0 is top=100%.
        const topPct = (1 - d.nHigh) * 100;
        const rangePct = (d.nHigh - d.nLow) * 100;

        el.style.top = `${topPct}%`;
        el.style.height = `${Math.max(1, rangePct)}%`;
        el.style.left = `${(i / visibleCount) * 100}%`;
        el.style.width = `${(1 / visibleCount) * 100 * 0.65}%`; // gap

        // Body (Inner Div)
        const body = el.querySelector('.candle-body') as HTMLElement;
        // Wick is handled by CSS height 100% relative to el? No, el is High-Low.
        // Wick should be height 100% width 1px centered.

        if (body) {
          // Body relative to el (which IS the High-Low range)
          // nOpen and nClose are within [nLow, nHigh]
          // bodyTop relative to el high: (nHigh - max(open, close)) / (nHigh - nLow)
          const range = d.nHigh - d.nLow;
          if (range === 0) {
            body.style.top = '0';
            body.style.height = '1px';
          } else {
            const bodyTop = (d.nHigh - Math.max(d.nOpen, d.nClose)) / range;
            const bodyHeight = Math.abs(d.nOpen - d.nClose) / range;

            body.style.top = `${bodyTop * 100}%`;
            body.style.height = `${Math.max(5, bodyHeight * 100)}%`; // Min height for visibility
          }
        }

        // SVG Point
        const svgX = (i / visibleCount) * 100; // percent
        const svgY = (1 - d.nSma) * 100; // percent inverse
        if (svgPathD === "") svgPathD = `M ${svgX} ${svgY}`;
        else svgPathD += ` L ${svgX} ${svgY}`;
      }

      if (chartPathRef.current) {
        chartPathRef.current.setAttribute("d", svgPathD);
      }


      // --- 3D SCENE TRANSFORMS ---
      const vel = state.current.velocity;
      const { mouseX, mouseY, scroll } = state.current;
      world.style.transform = `rotateX(${mouseY * 5 - vel * 0.5}deg) rotateY(${mouseX * 5}deg)`;
      viewport.style.perspective = `${1000 - Math.min(Math.abs(vel) * 10, 600)}px`;

      const items = Array.from(world.children) as HTMLElement[];
      const cameraZ = scroll * CONFIG.camSpeed;

      items.forEach((item) => {
        if (!item.classList.contains('item') && !item.classList.contains('star')) return;

        const type = item.dataset.type;
        const baseZ = parseFloat(item.dataset.basez || "0");
        const x = parseFloat(item.dataset.x || "0");
        const y = parseFloat(item.dataset.y || "0");
        const rot = parseFloat(item.dataset.rot || "0");

        let relZ = baseZ + cameraZ;
        const modC = loopSize;
        let vizZ = ((relZ % modC) + modC) % modC;
        if (vizZ > 500) vizZ -= modC;

        let alpha = 1;
        if (vizZ < -3000) alpha = 0;
        else if (vizZ < -2000) alpha = (vizZ + 3000) / 1000;
        if (vizZ > 100 && type !== 'star') alpha = 1 - ((vizZ - 100) / 400);
        if (alpha < 0) alpha = 0;

        item.style.opacity = alpha.toString();

        if (alpha > 0) {
          let trans = `translate3d(${x}px, ${y}px, ${vizZ}px)`;
          if (type === 'star') {
            const stretch = Math.max(1, Math.min(1 + Math.abs(vel) * 0.1, 10));
            trans += ` scale3d(1, 1, ${stretch})`;
          } else if (type === 'text') {
            trans += ` rotateZ(${rot}deg)`;
            if (Math.abs(vel) > 1) {
              const offset = vel * 2;
              item.style.textShadow = `${offset}px 0 #06b6d4, ${-offset}px 0 #10b981`;
            } else {
              item.style.textShadow = 'none';
            }
          } else {
            const t = time * 0.001;
            trans += ` rotateZ(${rot}deg) rotateY(${Math.sin(t + x) * 10}deg)`;
          }
          item.style.transform = trans;
        }
      });

      reqRef.current = requestAnimationFrame(animate);
    };

    reqRef.current = requestAnimationFrame(animate);
    return () => { if (reqRef.current) cancelAnimationFrame(reqRef.current); };
  }, []);

  const renderItems = () => {
    const items = [];
    for (let i = 0; i < CONFIG.itemCount; i++) {
      const isHeading = i % 4 === 0;
      const baseZ = -i * CONFIG.zGap;
      if (isHeading) {
        const text = BIG_TEXTS[i % BIG_TEXTS.length];
        items.push(
          <div key={`text-${i}`} className="item" data-type="text" data-basez={baseZ} data-x={0} data-y={0} data-rot={0}>
            <div className="big-text">{text}</div>
          </div>
        );
      } else {
        const cardData = CARDS_DATA[i % CARDS_DATA.length];
        const angle = (i / CONFIG.itemCount) * Math.PI * 6;
        const x = Math.cos(angle) * (window.innerWidth * 0.3 || 400);
        const y = Math.sin(angle) * (window.innerHeight * 0.3 || 300);
        const rot = (Math.random() - 0.5) * 30;
        items.push(
          <div key={`card-${i}`} className="item" data-type="card" data-basez={baseZ} data-x={x} data-y={y} data-rot={rot} style={{ "--accent": cardData.color } as React.CSSProperties}>
            <div className="card-glitch">
              <div className="card-header-glitch">
                <span className="card-id" style={{ color: cardData.color }}>{cardData.id}</span>
                <div className="w-2.5 h-2.5" style={{ backgroundColor: cardData.color }}></div>
              </div>
              <h2>{cardData.title}</h2>
              <p className="mt-4 text-slate-300 font-mono leading-relaxed">{cardData.desc}</p>
              {cardData.isCta ? (
                <Link to={token ? "/dashboard" : "/login"} className="mt-6 block w-full py-3 text-slate-950 font-bold text-center hover:bg-white transition-colors" style={{ backgroundColor: cardData.color }}>{token ? "ENTER SYSTEM" : "INITIALIZE"}</Link>
              ) : (
                <div className="card-footer-glitch mt-auto"><span>{cardData.meta}</span><span>{(Math.random() * 100).toFixed(1)}MB</span></div>
              )}
              <div className="absolute bottom-8 right-8 text-6xl opacity-10 font-black">0{i}</div>
            </div>
          </div>
        );
      }
    }
    return items;
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 0; i < CONFIG.starCount; i++) {
      const baseZ = -Math.random() * loopSize;
      stars.push(<div key={`star-${i}`} className="star" data-type="star" data-basez={baseZ} data-x={(Math.random() - 0.5) * 3000} data-y={(Math.random() - 0.5) * 3000} />);
    }
    return stars;
  };

  return (
    <div className="brutal-landing-root">
      <div className="hud">
        <div className="hud-top">
          <span>SYS.READY</span>

          <div className="candle-container" ref={chartRef}>
            <svg className="ma-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path ref={chartPathRef} className="ma-path" d="" />
            </svg>
            <div className="candle-wrapper">
              {Array.from({ length: 60 }).map((_, i) => (
                <div key={i} ref={el => { candleRefs.current[i] = el; }} className="candle-item">
                  <div className="candle-wick"></div>
                  <div className="candle-body"></div>
                </div>
              ))}
            </div>
          </div>

          <span>FPS: <strong id="fps">60</strong></span>
        </div>
        <div className="center-nav">SCROLL VELOCITY // <strong id="vel-readout">0.00</strong></div>
        <div className="hud-bottom">
          <span>COORD: <strong id="coord">0</strong></span>
          <div className="hud-line"></div>
          <span>VER 2.0.4 [LEGACY]</span>
        </div>
      </div>

      <div className="viewport" id="viewport" ref={viewportRef}>
        <div className="world" id="world" ref={worldRef}>
          {renderItems()}
          {renderStars()}
        </div>
      </div>
      <div className="scroll-proxy"></div>
    </div>
  );
}
