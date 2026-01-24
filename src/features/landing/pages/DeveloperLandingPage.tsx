import { useEffect, useRef, useState } from 'react';
import Lenis from '@studio-freight/lenis';
import { Link } from 'react-router-dom';
import { useAuth } from '@/core/store/auth.slice';
import { ChevronRight, ExternalLink } from 'lucide-react';

/* --- CONTENT MAPPING --- */
// We map the "Legacy Wealth Ecosystem" content to the "Cards" and "Big Text" of the new design.

const BIG_TEXTS = ["LEGACY", "WEALTH", "FUTURE", "CLAN", "ASSETS", "BUILD", "GROW", "EMPIRE"];

const CARDS_DATA = [
  {
    title: "THE SEED",
    id: "STG-01",
    desc: "Learning basics. Gamified savings & financial literacy. Ages 6-12.",
    meta: "FOUNDATION"
  },
  {
    title: "THE BUILDER",
    id: "STG-02",
    desc: "Phygital Tools. Applying knowledge in challenges. Ages 13-17.",
    meta: "ARCHITECTURE"
  },
  {
    title: "THE TYCOON",
    id: "STG-03",
    desc: "Managing empires. Real-world trading & asset management.",
    meta: "EXPANSION"
  },
  {
    title: "SQUADS",
    id: "FEAT-01",
    desc: "Multi-User Squads. Parents as LPs, children as active Managers.",
    meta: "COLLAB"
  },
  {
    title: "PROOF",
    id: "FEAT-02",
    desc: "Proof of Work. Smart contracts verify education before capital.",
    meta: "VERIFY"
  },
  {
    title: "DAO",
    id: "FEAT-03",
    desc: "LegacyDAO. Family voting on strategies & charitable allocations.",
    meta: "GOVERNANCE"
  },
  {
    title: "JOIN US",
    id: "CTA-00",
    desc: "Ready to Mint Your Legacy? Spots limited for Alpha Cohort.",
    meta: "WAITLIST",
    isCta: true
  }
];

const CONFIG = {
  itemCount: 20, // Total items including filler
  starCount: 150,
  zGap: 800,
  camSpeed: 2.5,
};

const loopSize = CONFIG.itemCount * CONFIG.zGap;

export default function DeveloperLandingPage() {
  const { token } = useAuth();
  const worldRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [hudState, setHudState] = useState({ fps: 60, velocity: 0, coord: 0 });
  const reqRef = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Mutable state for the loop to avoid react re-renders
  const state = useRef({
    scroll: 0,
    velocity: 0,
    targetSpeed: 0,
    mouseX: 0,
    mouseY: 0
  });

  useEffect(() => {
    // --- INIT LENIS ---
    // --- INIT LENIS ---
    // Note: The Lenis version installed might have different option names than the snippet.
    // For @studio-freight/lenis (v1.x), options are: wrapper, content, wheelEventsTarget, smoothWheel, smoothTouch, syncTouch, syncTouchLerp, touchInertiaMultiplier, duration, easing, lerp, infinite, orientation, gestureOrientation, touchMultiplier, wheelMultiplier, normalizeWheel, autoResize
    const lenis = new Lenis({
      smoothWheel: true,
      // smoothTouch: true, // often deprecated or enabled by default with different flag
      lerp: 0.08,
      orientation: 'vertical', // direction -> orientation in some versions, but let's check. 
      // safer to just use basic opts or cast to any if unsure of installed version types vs snippet
      // direction: 'vertical',
      gestureOrientation: 'vertical',
    } as any); // Casting to any to avoid TS errors with mismatched types between v1/v2 transition
    lenisRef.current = lenis;

    lenis.on('scroll', ({ scroll, velocity }: any) => {
      state.current.scroll = scroll;
      state.current.targetSpeed = velocity;
    });

    // --- MOUSE EVENTS ---
    const handleMouseMove = (e: MouseEvent) => {
      state.current.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      state.current.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // --- GENERATE ITEMS ---
    // We will generate the item data here to render in React, 
    // but for performance in this specific heavy 3D loop, keeping DOM refs is often smoother 
    // if replicating the exact vanilla logic. However, let's try to be "React-ish" where possible
    // but respect the heavy animation loop by ref-ing the items.

    // Actually, to strictly follow the visual style which relies on a "world" div and manual position updates:
    // I will let React render the DOM elements, but I need references to them to update style in RAF.

    // Let's create the items data only once.

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      lenis.destroy();
      cancelAnimationFrame(reqRef.current!);
    };
  }, []);

  // --- RAF LOOP ---
  useEffect(() => {
    const world = worldRef.current;
    const viewport = viewportRef.current;
    if (!world || !viewport) return;

    // We need to grab all .item elements
    // This is a bit "un-React" but efficient for this specific "port-from-vanilla" task
    let lastTime = 0;

    const animate = (time: number) => {
      lenisRef.current?.raf(time);

      const delta = time - lastTime;
      lastTime = time;

      const fps = time % 10 < 1 ? Math.round(1000 / (delta || 16)) : hudState.fps;
      // Note: Updating state inside RAF is bad for perf. We should throttle HUD updates or use refs for textContent.
      // For this demo, I will use direct DOM manipulation for HUD to keep 60fps.

      // Physics
      state.current.velocity += (state.current.targetSpeed - state.current.velocity) * 0.1;

      // Update HUD DOM directly to avoid re-renders
      if (document.getElementById('fps')) document.getElementById('fps')!.innerText = fps.toString();
      if (document.getElementById('vel-readout')) document.getElementById('vel-readout')!.innerText = Math.abs(state.current.velocity).toFixed(2);
      if (document.getElementById('coord')) document.getElementById('coord')!.innerText = state.current.scroll.toFixed(0);

      // Camera Tilt
      const vel = state.current.velocity;
      const { mouseX, mouseY, scroll } = state.current;

      const tiltX = mouseY * 5 - vel * 0.5;
      const tiltY = mouseX * 5;

      world.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

      // FOV
      const baseFov = 1000;
      const fov = baseFov - Math.min(Math.abs(vel) * 10, 600);
      viewport.style.perspective = `${fov}px`;

      // Items Logic
      // We need to iterate over the DOM children of 'world' that are 'items'
      // To map this correctly, we need the "baseZ" logic.
      // Since we rendered them via React, we need to know their index/baseZ.
      // I'll attach data-basez to them.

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

        // Infinite Wrapping
        let vizZ = ((relZ % modC) + modC) % modC;
        if (vizZ > 500) vizZ -= modC;

        // Opacity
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
              item.style.textShadow = `${offset}px 0 red, ${-offset}px 0 cyan`;
            } else {
              item.style.textShadow = 'none';
            }
          } else {
            // Card
            const t = time * 0.001;
            const float = Math.sin(t + x) * 10;
            trans += ` rotateZ(${rot}deg) rotateY(${float}deg)`;
          }
          item.style.transform = trans;
        }
      });

      reqRef.current = requestAnimationFrame(animate);
    };

    reqRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(reqRef.current!);
  }, []);

  // --- PREPARE ITEMS FOR RENDER ---
  // Replicate logical positioning from CodePen
  const renderItems = () => {
    const items = [];
    for (let i = 0; i < CONFIG.itemCount; i++) {
      const isHeading = i % 4 === 0;
      const baseZ = -i * CONFIG.zGap;

      if (isHeading) {
        const text = BIG_TEXTS[i % BIG_TEXTS.length];
        items.push(
          <div
            key={`text-${i}`}
            className="item"
            data-type="text"
            data-basez={baseZ}
            data-x={0} data-y={0} data-rot={0}
          >
            <div className="big-text">{text}</div>
          </div>
        );
      } else {
        // Card Mapping
        // We cycle through CARDS_DATA
        // We use 'i' to determine which card, but skpping headings (every 4th is heading)
        // Easier: just cycle CARDS_DATA with (i % CARDS_DATA.length)
        const cardData = CARDS_DATA[i % CARDS_DATA.length];

        const angle = (i / CONFIG.itemCount) * Math.PI * 6;
        const x = Math.cos(angle) * (window.innerWidth * 0.3 || 400);
        const y = Math.sin(angle) * (window.innerHeight * 0.3 || 300);
        const rot = (Math.random() - 0.5) * 30;

        items.push(
          <div
            key={`card-${i}`}
            className="item"
            data-type="card"
            data-basez={baseZ}
            data-x={x}
            data-y={y}
            data-rot={rot}
          >
            <div className="card-glitch">
              <div className="card-header-glitch">
                <span className="card-id">{cardData.id}</span>
                <div className="w-2.5 h-2.5 bg-[#ff003c]"></div>
              </div>
              <h2>{cardData.title}</h2>
              <p className="mt-4 text-xs text-white/70 font-mono leading-relaxed">{cardData.desc}</p>

              {cardData.isCta ? (
                <Link to={token ? "/dashboard" : "/login"} className="mt-6 block w-full py-3 bg-[#ff003c] text-black font-bold text-center hover:bg-white transition-colors">
                  {token ? "ENTER SYSTEM" : "INITIALIZE"}
                </Link>
              ) : (
                <div className="card-footer-glitch mt-auto">
                  <span>{cardData.meta}</span>
                  <span>{(Math.random() * 100).toFixed(1)}MB</span>
                </div>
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
      const x = (Math.random() - 0.5) * 3000;
      const y = (Math.random() - 0.5) * 3000;
      const baseZ = -Math.random() * loopSize;
      stars.push(
        <div
          key={`star-${i}`}
          className="star"
          data-type="star"
          data-basez={baseZ}
          data-x={x} data-y={y}
        />
      );
    }
    return stars;
  };

  return (
    <div className="brutal-landing-root">
      <StyleOverlay />

      {/* OVERLAYS */}
      <div className="scanlines"></div>
      <div className="vignette"></div>
      <div className="noise"></div>

      {/* HUD */}
      <div className="hud">
        <div className="hud-top">
          <span>SYS.READY</span>
          <div className="hud-line"></div>
          <span>FPS: <strong id="fps">60</strong></span>
        </div>
        <div className="center-nav">
          SCROLL VELOCITY // <strong id="vel-readout">0.00</strong>
        </div>
        <div className="hud-bottom">
          <span>COORD: <strong id="coord">0</strong></span>
          <div className="hud-line"></div>
          <span>VER 2.0.4 [LEGACY]</span>
        </div>
      </div>

      {/* 3D WORLD */}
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

const StyleOverlay = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;800&family=Syncopate:wght@400;700&display=swap');

    :root {
      --bg: #030303;
      --card-bg: rgba(10, 10, 10, 0.4);
      --text: #e0e0e0;
      --accent: #ff003c;
      --accent-2: #00f3ff;
      --border: rgba(255, 255, 255, 0.1);
      --font-display: 'Syncopate', sans-serif;
      --font-code: 'JetBrains Mono', monospace;
    }

    .brutal-landing-root {
      background: var(--bg);
      color: var(--text);
      font-family: var(--font-display);
      width: 100vw;
      min-height: 100vh;
      position: absolute;
      top: 0;
      left: 0;
      z-index: 9999; /* Force on top */
      cursor: crosshair;
    }

    /* --- OVERLAYS --- */
    .scanlines {
      position: fixed;
      inset: 0;
      background: linear-gradient(to bottom,
          rgba(255, 255, 255, 0),
          rgba(255, 255, 255, 0) 50%,
          rgba(0, 0, 0, 0.2) 50%,
          rgba(0, 0, 0, 0.2));
      background-size: 100% 4px;
      pointer-events: none;
      z-index: 10;
    }
    .vignette {
      position: fixed;
      inset: 0;
      background: radial-gradient(circle, transparent 40%, #000 120%);
      z-index: 11;
      pointer-events: none;
    }
    .noise {
      position: fixed;
      inset: 0;
      z-index: 12;
      opacity: 0.07;
      pointer-events: none;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
    }

    /* --- HUD --- */
    .hud {
      position: fixed;
      inset: 2rem;
      z-index: 20;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      font-family: var(--font-code);
      font-size: 10px;
      color: rgba(255, 255, 255, 0.5);
      text-transform: uppercase;
    }
    .hud-top, .hud-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .hud strong { color: var(--accent-2); }
    .hud-line {
      flex: 1;
      height: 1px;
      background: rgba(255, 255, 255, 0.2);
      margin: 0 1rem;
      position: relative;
    }
    .hud-line::after {
      content: '';
      position: absolute;
      right: 0;
      top: -2px;
      width: 5px;
      height: 5px;
      background: var(--accent);
    }
    .center-nav {
      align-self: flex-start;
      margin-top: auto;
      margin-bottom: auto;
      writing-mode: vertical-rl;
      transform: rotate(180deg);
    }

    /* --- 3D SCENE --- */
    .viewport {
      position: fixed;
      inset: 0;
      perspective: 1000px;
      overflow: hidden;
      z-index: 1;
    }
    .world {
      position: absolute;
      top: 50%;
      left: 50%;
      transform-style: preserve-3d;
      will-change: transform;
    }
    .item {
      position: absolute;
      left: 0;
      top: 0;
      backface-visibility: hidden;
      transform-origin: center center;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* --- CARDS & CONTENT --- */
    .card-glitch {
      width: 320px;
      min-height: 400px; /* Adapted height */
      background: var(--card-bg);
      border: 1px solid var(--border);
      position: relative;
      padding: 2rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.5), 0 20px 50px rgba(0, 0, 0, 0.5);
      transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      transform: translate(-50%, -50%); /* Centering */
    }

    /* Hover Effect strictly for non-touch */
    @media (hover: hover) {
      .card-glitch:hover {
        border-color: var(--accent);
        box-shadow: 0 0 30px rgba(255, 0, 60, 0.2);
        background: rgba(20, 20, 20, 0.8);
        z-index: 100;
      }
    }

    .card-glitch::before, .card-glitch::after {
      content: '';
      position: absolute;
      width: 10px;
      height: 10px;
      border: 1px solid transparent;
      transition: 0.3s;
    }
    .card-glitch::before {
      top: -1px; left: -1px;
      border-top-color: var(--text);
      border-left-color: var(--text);
    }
    .card-glitch::after {
      bottom: -1px; right: -1px;
      border-bottom-color: var(--text);
      border-right-color: var(--text);
    }
    .card-glitch:hover::before, .card-glitch:hover::after {
      width: 100%; height: 100%;
      border-color: var(--accent);
    }

    .card-header-glitch {
      border-bottom: 1px solid var(--border);
      padding-bottom: 1rem;
      margin-bottom: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .card-id {
      font-family: var(--font-code);
      color: var(--accent);
      font-size: 0.8rem;
    }
    .card-glitch h2 {
      font-size: 2rem;
      line-height: 0.9;
      margin: 0;
      text-transform: uppercase;
      font-weight: 700;
      color: #fff;
      mix-blend-mode: hard-light;
    }
    .card-footer-glitch {
      margin-top: auto;
      font-family: var(--font-code);
      font-size: 0.7rem;
      color: rgba(255, 255, 255, 0.4);
      display: flex;
      justify-content: space-between;
    }

    /* --- BIG TEXT --- */
    .big-text {
      font-size: 15vw;
      font-weight: 800;
      color: transparent;
      -webkit-text-stroke: 2px rgba(255, 255, 255, 0.15);
      text-transform: uppercase;
      white-space: nowrap;
      transform: translate(-50%, -50%);
      pointer-events: none;
      letter-spacing: -0.5rem;
      mix-blend-mode: overlay;
    }

    /* --- PARTICLES --- */
    .star {
      position: absolute;
      width: 2px;
      height: 2px;
      background: white;
      transform: translate(-50%, -50%);
    }

    /* --- SCROLL PROXY --- */
    .scroll-proxy {
      height: 10000vh; /* Massive scroll area */
      width: 100%;
      z-index: -1;
    }
  `}</style>
);
