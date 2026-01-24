import { useRef, useState, useLayoutEffect, useMemo } from 'react';
import './DeveloperLandingPage.css';
import Lenis from '@studio-freight/lenis';
import { Link } from 'react-router-dom';
import { useAuth } from '@/core/store/auth.slice';
import { ScrollCandleBackground, ScrollCandleBackgroundHandle } from '../components/ScrollCandleBackground';
import AuthTerminal from '../components/AuthTerminal';
import labImg from '@/assets/cards/lab.png';
import houseImg from '@/assets/cards/house.png';

/* --- CONTENT MAPPING --- */
const BIG_TEXTS = [
  { text: "LEGACY", color: "#e2e8f0" },
  { text: "WEALTH", color: "#fbbf24" },
  { text: "FUTURE", color: "#06b6d4" },
  { text: "CLAN", color: "#f87171" },
  { text: "ASSETS", color: "#10b981" },
  { text: "BUILD", color: "#f59e0b" },
  { text: "GROW", color: "#84cc16" },
  { text: "EMPIRE", color: "#8b5cf6" },
  { text: "ACCESS", color: "#22d3ee" } // Login/Register
];

const CARDS_DATA = [
  { title: "THE SEED", id: "STG-01", desc: "Learning basics. Gamified savings & financial literacy. Ages 6-12.", meta: "FOUNDATION", color: "#10b981", image: labImg },
  { title: "THE BUILDER", id: "STG-02", desc: "Phygital Tools. Applying knowledge in challenges. Ages 13-17.", meta: "ARCHITECTURE", color: "#06b6d4", image: houseImg },
  { title: "THE TYCOON", id: "STG-03", desc: "Managing empires. Real-world trading & asset management.", meta: "EXPANSION", color: "#f59e0b", image: labImg },
  { title: "SQUADS", id: "FEAT-01", desc: "Multi-User Squads. Parents as LPs, children as active Managers.", meta: "COLLAB", color: "#818cf8", image: labImg },
  { title: "PROOF", id: "FEAT-02", desc: "Proof of Work. Smart contracts verify education before capital.", meta: "VERIFY", color: "#34d399", image: labImg },
  { title: "DAO", id: "FEAT-03", desc: "LegacyDAO. Family voting on strategies & charitable allocations.", meta: "GOVERNANCE", color: "#fbbf24", image: labImg },
  { title: "JOIN US", id: "CTA-00", desc: "Ready to Mint Your Legacy? Spots limited for Alpha Cohort.", meta: "WAITLIST", isCta: true, color: "#22d3ee", image: labImg }
];


const CONFIG = {
  itemCount: 36, // 9 headers * 4 spacing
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

      // Stop scroll exactly at the Access Terminal
      // Terminal index is 34.
      // Terminal BaseZ = -(34 * CONFIG.zGap) - CONFIG.startOffset.
      // We want Terminal to be at Z = -100 (slightly in front)
      // relZ = baseZ + cameraZ => -100 = baseZ + cameraZ => cameraZ = -100 - baseZ
      // cameraZ = scroll * camSpeed => scroll = (-100 - baseZ) / camSpeed
      const terminalIndex = 34;
      const terminalBaseZ = -(terminalIndex * CONFIG.zGap) - CONFIG.startOffset;
      const stopScrollVal = (-100 - terminalBaseZ) / CONFIG.camSpeed;

      // Clamp scroll for visual transforms
      // Allow a bit of overscroll but clamp the camera? 
      // User says "ahi termina el scroll".
      const effectiveScroll = Math.min(state.current.scroll, stopScrollVal);

      // Clamp progress to 1
      const progress = Math.min(1, Math.max(0, effectiveScroll / maxScroll));

      // Update background candles
      if (bgCandleRef.current) {
        bgCandleRef.current.update(progress);
      }

      // Update HUD Status
      const statusEl = document.getElementById('sys-status');
      if (statusEl) {
        if (progress >= 0.99) {
          statusEl.innerText = "ACCESS_CONTROL_REQUIRED";
          statusEl.style.color = "#22d3ee"; // Cyan
          statusEl.style.textShadow = "0 0 10px rgba(34, 211, 238, 0.5)";
        } else {
          statusEl.innerText = `SYSTEM INITIALIZING... [${(progress * 100).toFixed(0)}%]`;
          statusEl.style.color = "inherit";
          statusEl.style.textShadow = "none";
        }
      }

      // --- 3D SCENE TRANSFORMS ---
      const vel = state.current.velocity;
      const { mouseX, mouseY } = state.current; // use effectiveScroll
      // Reduce rotation effect when near end to help clicking
      const rotInfluence = Math.max(0, 1 - (progress * 1.5));

      world.style.transform = `rotateX(${mouseY * 5 * rotInfluence - vel * 0.5 * rotInfluence}deg) rotateY(${mouseX * 5 * rotInfluence}deg)`;
      viewport.style.perspective = `${1000 - Math.min(Math.abs(vel) * 10, 600)}px`;

      const items = Array.from(world.children) as HTMLElement[];
      const cameraZ = effectiveScroll * CONFIG.camSpeed;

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

        // Default: no pointer events to prevent ghost clicks
        item.style.pointerEvents = 'none';

        if (relZ > 500) {
          // Behind camera
          alpha = 0;
          // SPECIAL CASE: Auth Terminal should NOT disappear if we are effectively "at the end"
          // but technically if it's > 500 it's gone.
          // However, user wants it to stay.
          if (type === 'auth') {
            // Keep it visible as long as possible? 
            // If we scroll past it, it's gone.
            // We probably want to make it stick? 
            // For now, let's just extend the visible range.
            if (relZ < 1000) alpha = 1;
          }
        } else if (relZ > 0) {
          // Passing camera
          alpha = 1 - (relZ / 500);
          if (type === 'auth') alpha = 1; // Don't fade auth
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
        }

        // Special Logic: Hide first group until legacy full
        if (item.dataset.group === "0") {
          if (revealP < 1) { // Not fully revealed
            alpha = 0;
          }
        }

        // Auth Terminal fade prevention logic (remains)
        if (type === 'auth' && relZ > -1000 && relZ < 800) {
          alpha = 1;
        }

        // Enable pointer events ONLY if visible and interactive type
        if (alpha > 0.5 && (type === 'auth' || type === 'card')) {
          item.style.pointerEvents = 'auto';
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
          } else if (type === 'auth') {
            // Stable transform for auth, no rotation
            trans = `translate3d(0px, 0px, ${relZ}px)`;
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
        // Normal card logic
        // Use (i-1) to ensure the first card (i=1) maps to CARDS_DATA[0] ("THE SEED")
        const cardData = CARDS_DATA[(i - 1) % CARDS_DATA.length];

        // Special Case: Auth Section (Index > 32)
        // ACCESS header is at 32.
        // We have slots 33, 34, 35.
        // Place Terminal at 34.
        if (i > 32) {
          if (i === 34) {
            items.push(
              <div key={`auth-${i}`} className="item" data-type="auth" data-basez={baseZ} data-x={0} data-y={0} data-rot={0} style={{ zIndex: 100 }}>
                <AuthTerminal />
              </div>
            );
          }
          // Skip others in this block to keep it clean, or add floaters?
          // Let's just skip to focus on the Terminal.
          continue;
        }

        // Normal Cards
        const angle = (i / CONFIG.itemCount) * Math.PI * 6;
        const x = Math.cos(angle) * (window.innerWidth * 0.3 || 400);
        const y = Math.sin(angle) * (window.innerHeight * 0.3 || 300);
        const rot = (Math.random() - 0.5) * 30;

        // Group 0 are cards between LEGACY and WEALTH (i=1,2,3)
        const isGroup0 = i < 4;

        items.push(
          <div key={`card-${i}`} className="item" data-group={isGroup0 ? "0" : "n"} data-type="card" data-basez={baseZ} data-x={x} data-y={y} data-rot={rot} style={{ "--accent": cardData.color } as React.CSSProperties}>
            <div className="mobile-device" style={{ borderColor: cardData.color, boxShadow: `0 0 30px ${cardData.color}20` }}>
              {/* Bezel */}
              <div className="mobile-notch"></div>

              {/* Screen */}
              <div className="mobile-screen relative flex flex-col">
                {/* Background Image Layer */}
                {/* Background Image Layer */}
                {cardData.image && (
                  <>
                    <div
                      className="absolute inset-0 z-0 opacity-90"
                      style={{
                        backgroundImage: `url(${cardData.image})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        // No grayscale
                      }}
                    />
                    <div className="absolute inset-0 z-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-slate-950/10" />
                  </>
                )}

                {/* Status Bar */}
                <div className="flex justify-between px-6 pt-2 pb-1 text-[10px] items-center text-white/50 font-mono relative z-10">
                  <span>9:41</span>
                  <div className="flex gap-1">
                    <span className="w-3 h-3 bg-white/20 rounded-full"></span>
                    <span className="w-3 h-3 bg-white/20 rounded-full"></span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col p-6 pt-4 relative z-10">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-mono text-xs tracking-wider" style={{ color: cardData.color }}>SYS.{cardData.meta}</span>
                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: cardData.color }}></div>
                  </div>

                  <div className="w-10 h-10 rounded-full flex items-center justify-center border border-white/10 mb-4" style={{ backgroundColor: `${cardData.color}20`, backdropFilter: 'blur(4px)' }}>
                    <span className="font-mono font-bold" style={{ color: cardData.color }}>{(i % 9) + 1}</span>
                  </div>

                  <h2 className="text-xl font-bold text-white tracking-tight leading-none mb-3 drop-shadow-md">{cardData.title}</h2>
                  <p className="text-white/60 text-xs leading-relaxed font-mono drop-shadow">{cardData.desc}</p>

                  {cardData.isCta ? (
                    <Link to={token ? "/dashboard" : "/login"} className="mt-auto w-full py-3 rounded-xl text-slate-950 font-bold text-center text-xs hover:opacity-90 transition-opacity" style={{ backgroundColor: cardData.color }}>
                      {token ? "ENTER SYSTEM" : "INITIALIZE"}
                    </Link>
                  ) : (
                    <div className="mt-auto pt-4 border-t border-white/10 flex justify-between text-[10px] text-white/40 font-mono">
                      <span>ID: {cardData.id}</span>
                      <span>{(Math.random() * 100).toFixed(1)} MB</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Home Indicator */}
              <div className="mobile-home-bar"></div>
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

  // Calculate exact scroll height needed
  const terminalIndex = 34;
  const terminalBaseZ = -(terminalIndex * CONFIG.zGap) - CONFIG.startOffset;
  // We want to stop when CameraZ reaches approx (-terminalBaseZ - 100)
  // CameraZ = scroll * camSpeed
  const requiredScroll = (-terminalBaseZ - 100) / CONFIG.camSpeed;
  // Total page height = viewport + scrollable distance
  const proxyHeight = typeof window !== 'undefined' ? requiredScroll + window.innerHeight : 50000;

  return (
    <div className="brutal-landing-root">
      {/* Background Candles */}
      <ScrollCandleBackground ref={bgCandleRef} />

      <div className="hud">
        <div className="hud-top">
          <span id="sys-status">SYS.READY</span>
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
      <div className="scroll-proxy" style={{ height: `${proxyHeight}px` }}></div>
    </div>
  );
}
