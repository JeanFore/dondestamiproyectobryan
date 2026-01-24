import { useRef, useState, useLayoutEffect } from 'react';
import './DeveloperLandingPage.css';
import Lenis from '@studio-freight/lenis';
import { Link } from 'react-router-dom';
import { useAuth } from '@/core/store/auth.slice';
import { ScrollCandleBackground, ScrollCandleBackgroundHandle } from '../components/ScrollCandleBackground';

/* --- CONTENT MAPPING --- */
const BIG_TEXTS = [
  { text: "LEGACY", color: "#e2e8f0" },
  { text: "WEALTH", color: "#fbbf24" },
  { text: "FUTURE", color: "#06b6d4" },
  { text: "CLAN", color: "#f87171" },
  { text: "ASSETS", color: "#10b981" },
  { text: "BUILD", color: "#f59e0b" },
  { text: "GROW", color: "#84cc16" },
  { text: "EMPIRE", color: "#8b5cf6" }
];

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
  itemCount: 32, // 8 headers * 4 spacing
  starCount: 150,
  zGap: 2500, // Even more spacing
  camSpeed: 1.5, // Slower movement = more scroll needed
  startOffset: 2500 // Start further back
};

const totalZ = CONFIG.itemCount * CONFIG.zGap + CONFIG.startOffset;

export default function DeveloperLandingPage() {
  const { token } = useAuth();
  const worldRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const bgCandleRef = useRef<ScrollCandleBackgroundHandle>(null);

  const [hudState, setHudState] = useState({ fps: 60, velocity: 0, coord: 0 });
  const reqRef = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const state = useRef({
    scroll: 0,
    velocity: 0,
    targetSpeed: 0,
    mouseX: 0,
    mouseY: 0
  });

  // Init Lenis and Mouse
  useLayoutEffect(() => {
    // --- INIT LENIS ---
    const lenis = new Lenis({
      smoothWheel: true,
      lerp: 0.08,
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      // Allow infinite scroll downwards but we will clamp visual logic? 
      // User said "terminar en EMPIRE", basically stop. 
      // But usually we just let them scroll to bottom of page.
      infinite: false,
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

  // Animation Loop
  useLayoutEffect(() => {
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

      // --- CHART ANIMATION (LINEAR) ---
      // Map scroll directly to progress. 
      // We want the chart to complete by the time we reach the end.
      // Total scrollable height approx `totalZ / CONFIG.camSpeed`.
      const maxScroll = totalZ / CONFIG.camSpeed;
      const progress = Math.min(1, Math.max(0, state.current.scroll / maxScroll));

      // Update background candles
      if (bgCandleRef.current) {
        bgCandleRef.current.update(progress);
      }

      // Update HUD Status
      const statusEl = document.getElementById('sys-status');
      if (statusEl) {
        if (progress >= 0.99) {
          statusEl.innerText = "READY TO ENTER ECOSYSTEM";
          statusEl.style.color = "#10b981"; // Green
          statusEl.style.textShadow = "0 0 10px rgba(16, 185, 129, 0.5)";
        } else {
          statusEl.innerText = `SYSTEM INITIALIZING... [${(progress * 100).toFixed(0)}%]`;
          statusEl.style.color = "inherit";
          statusEl.style.textShadow = "none";
        }
      }

      // --- 3D SCENE TRANSFORMS ---
      const vel = state.current.velocity;
      const { mouseX, mouseY, scroll } = state.current;
      world.style.transform = `rotateX(${mouseY * 5 - vel * 0.5}deg) rotateY(${mouseX * 5}deg)`;
      viewport.style.perspective = `${1000 - Math.min(Math.abs(vel) * 10, 600)}px`;

      const items = Array.from(world.children) as HTMLElement[];
      const cameraZ = scroll * CONFIG.camSpeed;

      // Calculate Legacy Reveal Progress
      // Legacy is at -CONFIG.startOffset.
      // We want it to reveal as we approach from startOffset to (startOffset - 1000)?
      // Actually, relZ starts at -startOffset (e.g. -1500).
      // We want full reveal when relZ is around -500?
      // window: -1500 to -500. Range 1000.
      const legacyBaseZ = -CONFIG.startOffset;
      const legacyRelZ = legacyBaseZ + cameraZ;
      // Start reveal at -1500, end at -200.
      const revealStart = -1500;
      const revealEnd = -200;
      const revealP = Math.max(0, Math.min(1, (legacyRelZ - revealStart) / (revealEnd - revealStart)));

      items.forEach((item) => {
        if (!item.classList.contains('item') && !item.classList.contains('star')) return;

        const type = item.dataset.type;
        const baseZ = parseFloat(item.dataset.basez || "0");
        const x = parseFloat(item.dataset.x || "0");
        const y = parseFloat(item.dataset.y || "0");
        const rot = parseFloat(item.dataset.rot || "0");

        // Linear Z logic: Items are placed at baseZ (negative values).
        // Camera moves forward (cameraZ increases).
        // relZ = baseZ + cameraZ.
        // If relZ is 0, item is at camera.
        // If relZ > 1000, item is behind camera (gone).

        let relZ = baseZ + cameraZ;

        // Visibility Logic
        // Fade in as they approach (from deep Z)
        // Fade out as they pass camera

        let alpha = 0;

        // Distance from camera (0)
        // Far away items (e.g. -3000) should be visible?
        // Standard fog: 
        // if relZ < -2000 -> fade out

        if (relZ > 500) {
          // Behind camera
          alpha = 0;
        } else if (relZ > 0) {
          // Passing camera
          alpha = 1 - (relZ / 500);
        } else if (relZ > -3000) {
          // In view
          // Map -3000..0 to 0..1 alpha? Or just 1.
          // Let's fade them in from -4000 to -2000
          if (relZ < -2000) {
            alpha = (relZ + 3000) / 1000;
          } else {
            alpha = 1;
          }
        } else {
          // Too far
          alpha = 0;
        }

        // Special Logic: Typewriter for LEGACY
        if (item.classList.contains('legacy-title-container')) {
          // Find chars
          const chars = item.querySelectorAll('.char');
          const count = chars.length;
          const visibleCount = Math.floor(revealP * count);

          chars.forEach((char: any, idx) => {
            char.style.opacity = idx < visibleCount ? '1' : '0.1'; // 0.1 for ghost effect or 0
          });

          // Ensure title itself is visible if in range
          // alpha is managed by standard logic, but chars manage their own opacity relative to container
        }

        // Special Logic: Hide first group until legacy full
        if (item.dataset.group === "0") {
          if (revealP < 1) { // Not fully revealed
            alpha = 0;
          }
        }

        item.style.opacity = Math.max(0, Math.min(1, alpha)).toString();

        // Only transform visible items
        if (alpha > 0) {
          let trans = `translate3d(${x}px, ${y}px, ${relZ}px)`;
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
      const baseZ = -i * CONFIG.zGap - CONFIG.startOffset;
      if (isHeading) {
        // Fix indexing to show all Headers in order
        const textIndex = Math.floor(i / 4) % BIG_TEXTS.length;
        const { text, color } = BIG_TEXTS[textIndex];

        let content;
        if (text === "LEGACY") {
          // Typewriter structure
          content = (
            <div className="big-text legacy-title" style={{ "--header-color": color } as React.CSSProperties}>
              {text.split('').map((char, ci) => (
                <span key={ci} className="char" style={{ opacity: 0, transition: 'opacity 0.1s' }}>{char}</span>
              ))}
            </div>
          );
        } else {
          content = <div className="big-text" style={{ "--header-color": color } as React.CSSProperties}>{text}</div>;
        }

        items.push(
          <div key={`text-${i}`} className={`item ${text === "LEGACY" ? "legacy-title-container" : ""}`} data-type="text" data-basez={baseZ} data-x={0} data-y={0} data-rot={0}>
            {content}
          </div>
        );
      } else {
        const cardData = CARDS_DATA[i % CARDS_DATA.length];
        const angle = (i / CONFIG.itemCount) * Math.PI * 6;
        const x = Math.cos(angle) * (window.innerWidth * 0.3 || 400);
        const y = Math.sin(angle) * (window.innerHeight * 0.3 || 300);
        const rot = (Math.random() - 0.5) * 30;

        // Group 0 are cards between LEGACY and WEALTH (i=1,2,3)
        const isGroup0 = i < 4;

        items.push(
          <div key={`card-${i}`} className="item" data-group={isGroup0 ? "0" : "n"} data-type="card" data-basez={baseZ} data-x={x} data-y={y} data-rot={rot} style={{ "--accent": cardData.color } as React.CSSProperties}>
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
      const baseZ = -Math.random() * totalZ;
      stars.push(<div key={`star-${i}`} className="star" data-type="star" data-basez={baseZ} data-x={(Math.random() - 0.5) * 3000} data-y={(Math.random() - 0.5) * 3000} />);
    }
    return stars;
  };

  return (
    <div className="brutal-landing-root">
      {/* Background Candles */}
      <ScrollCandleBackground ref={bgCandleRef} />

      <div className="hud">
        <div className="hud-top">
          <span id="sys-status">SYS.READY</span>
          {/* Old chart removed */}
        </div>
        <div className="hud-bottom">
          <span>&copy; 2026 RIGHTS RESERVED</span>
          <div className="hud-line"></div>
          <span>DEVELOPED BY ADRIFTDESIGNCOL</span>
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
