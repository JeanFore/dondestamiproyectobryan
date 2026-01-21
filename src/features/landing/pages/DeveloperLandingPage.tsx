import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BrainCircuit,
  ChevronDown,
  Globe,
  Landmark,
  Layout,
  Leaf,
  MessagesSquare,
  ShieldCheck,
  Sprout,
  Users,
  Zap,
} from 'lucide-react';
import { useAuth } from '@/core/store/auth.slice';

export default function DeveloperLandingPage() {
  const { token } = useAuth();
  const targetRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start start', 'end end'],
  });

  // --- Parallax Transformations ---
  // Evolution of the Avatar (Scale & Opacity crossfades)
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1.2, 1.5]);
  const opacityStage1 = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const opacityStage2 = useTransform(scrollYProgress, [0.3, 0.4, 0.7], [0, 1, 0]);
  const opacityStage3 = useTransform(scrollYProgress, [0.7, 0.9], [0, 1]);

  // Background elements movement
  const yBack1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const yBack2 = useTransform(scrollYProgress, [0, 1], [0, -500]);
  const rotateOrb = useTransform(scrollYProgress, [0, 1], [0, 180]);

  return (
    <div className="bg-slate-950 text-slate-50 selection:bg-cyan-500/30 font-sans overflow-x-hidden">
      {/* --- HERO SECTION --- */}
      <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950" />
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-30 pointer-events-none">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
            className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] bg-[conic-gradient(from_0deg_at_50%_50%,transparent_0deg,theme(colors.cyan.900)_180deg,transparent_360deg)] blur-3xl opacity-20"
          />
        </div>

        {/* Hero Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-center z-10 px-6 max-w-5xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/20 text-cyan-400 text-xs font-bold tracking-widest uppercase mb-6 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            Legacy Wealth Ecosystem
          </div>

          <h1 className="text-5xl md:text-8xl font-black tracking-tight mb-6">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
              Generational
            </span>
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-emerald-400">
              Phygital Growth
            </span>
          </h1>

          <p className="text-lg md:text-2xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            La primera incubadora donde familias aprenden a crear, gestionar y multiplicar riqueza.
            <span className="block mt-2 text-cyan-200/80">Del juego a la realidad financiera.</span>
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              to={token ? '/dashboard' : '/login'}
              className="group relative px-8 py-4 bg-slate-50 text-slate-950 font-bold text-sm uppercase tracking-wider rounded-full overflow-hidden hover:scale-105 transition-transform"
            >
              <span className="relative z-10 flex items-center gap-2">
                Join the Ecosystem <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-emerald-400 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity blur-lg" />
            </Link>

            <button className="px-8 py-4 bg-slate-900 border border-slate-700 text-slate-300 font-bold text-sm uppercase tracking-wider rounded-full hover:bg-slate-800 hover:border-slate-500 transition-colors">
              Watch the Explainer
            </button>
          </div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 text-slate-500"
        >
          <ChevronDown className="w-6 h-6" />
        </motion.div>
      </section>

      {/* --- PARALLAX EVOLUTION SECTION --- */}
      <div ref={targetRef} className="relative h-[300vh] bg-slate-950">

        {/* STICKY CONTAINER */}
        <div className="sticky top-0 h-screen overflow-hidden flex items-center justify-center">

          {/* Dynamic Background Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]pointer-events-none" />

          {/* Floating Elements (Background) */}
          <motion.div style={{ y: yBack2, rotate: rotateOrb }} className="absolute right-[10%] top-[20%] w-64 h-64 rounded-full bg-emerald-500/5 blur-[100px]" />
          <motion.div style={{ y: yBack1 }} className="absolute left-[15%] bottom-[15%] w-96 h-96 rounded-full bg-cyan-500/5 blur-[80px]" />

          {/* THE AVATAR (Central Anchor) */}
          <motion.div
            style={{ scale }}
            className="relative z-20 flex flex-col items-center justify-center w-80 h-80 md:w-96 md:h-96"
          >
            {/* STAGE 1: SEED (Niño/Aprendizaje) */}
            <motion.div
              style={{ opacity: opacityStage1 }}
              className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 backdrop-blur-xl bg-slate-900/50 border border-emerald-500/20 rounded-full shadow-[0_0_50px_-12px_rgba(16,185,129,0.2)]"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-green-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20">
                <Sprout className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">The Seed</h3>
              <p className="text-slate-400 text-sm">Learning the basics. Gamified savings & financial literacy for ages 6-12.</p>
            </motion.div>

            {/* STAGE 2: GROWTH (Joven/Phygital) */}
            <motion.div
              style={{ opacity: opacityStage2 }}
              className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 backdrop-blur-xl bg-slate-900/60 border border-cyan-500/30 rounded-full shadow-[0_0_60px_-12px_rgba(6,182,212,0.3)]"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-cyan-500/20">
                <BrainCircuit className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">The Builder</h3>
              <p className="text-slate-400 text-sm">Building tools. Applying knowledge in Phygital challenges. Ages 13-17.</p>
            </motion.div>

            {/* STAGE 3: LEGACY (Adulto/Wealth) */}
            <motion.div
              style={{ opacity: opacityStage3 }}
              className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 backdrop-blur-xl bg-slate-900/80 border border-amber-500/30 rounded-full shadow-[0_0_80px_-12px_rgba(245,158,11,0.3)]"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-amber-500/20">
                <Landmark className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">The Tycoon</h3>
              <p className="text-slate-400 text-sm">Managing empires. Real-world trading, asset management & legacy.</p>
            </motion.div>
          </motion.div>

          {/* Context Text Panels (Appear alongside scroll) */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Stage 1 Text */}
            <motion.div style={{ opacity: opacityStage1, x: useTransform(scrollYProgress, [0, 0.2], [-50, 0]) }} className="absolute top-[20%] left-[5%] md:left-[15%] max-w-xs">
              <div className="flex items-center gap-3 mb-2 text-emerald-400">
                <Leaf className="w-5 h-5" /> <span className="text-sm font-bold uppercase tracking-widest">Foundation</span>
              </div>
              <p className="text-lg font-light text-slate-200">Start small. Understand value, effort, and reward through interactive quests.</p>
            </motion.div>

            {/* Stage 2 Text */}
            <motion.div style={{ opacity: opacityStage2, x: useTransform(scrollYProgress, [0.4, 0.6], [50, 0]) }} className="absolute top-[50%] right-[5%] md:right-[15%] max-w-xs text-right">
              <div className="flex items-center justify-end gap-3 mb-2 text-cyan-400">
                <span className="text-sm font-bold uppercase tracking-widest">Architecture</span> <Layout className="w-5 h-5" />
              </div>
              <p className="text-lg font-light text-slate-200">Connect the dots. Physical assets meet digital twins in a simulated economy.</p>
            </motion.div>

            {/* Stage 3 Text */}
            <motion.div style={{ opacity: opacityStage3, y: useTransform(scrollYProgress, [0.8, 1], [50, 0]) }} className="absolute bottom-[10%] left-[5%] md:left-[15%] max-w-xs">
              <div className="flex items-center gap-3 mb-2 text-amber-400">
                <Globe className="w-5 h-5" /> <span className="text-sm font-bold uppercase tracking-widest">Expansion</span>
              </div>
              <p className="text-lg font-light text-slate-200">Global reach. Multiply capital using professional interfaces and family offices.</p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* --- FEATURES GRID (Phygital Incubator) --- */}
      <section className="bg-slate-950 py-32 px-6 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              More than just a <span className="text-cyan-400">Platform</span>.
              <br />A Family <span className="text-emerald-400">Protocol</span>.
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Legacy Wealth Ecosystem combines education, gaming, and real-world finance into a single unified dashboard.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Users className="w-8 h-8 text-indigo-400" />}
              title="Multi-User Squads"
              description="Parents act as LPs (Liquidity Providers) while children operate as active Managers."
            />
            <FeatureCard
              icon={<ShieldCheck className="w-8 h-8 text-emerald-400" />}
              title="Proof of Work"
              description="Smart contracts verify completion of educational modules before unlocking capital."
            />
            <FeatureCard
              icon={<MessagesSquare className="w-8 h-8 text-amber-400" />}
              title="LegacyDAO Governance"
              description="Family voting on investment strategies and charitable allocations."
            />
          </div>
        </div>
      </section>

      {/* --- CTA SECTION --- */}
      <section className="relative py-32 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-cyan-950/20 to-slate-950 -z-10" />
        <div className="max-w-4xl mx-auto text-center border border-white/10 bg-white/5 backdrop-blur-xl rounded-3xl p-12 md:p-20 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-emerald-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />

          <Zap className="w-12 h-12 text-yellow-400 mx-auto mb-6" />
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Mint Your Legacy?</h2>
          <p className="text-slate-300 text-lg mb-10 max-w-xl mx-auto">
            Join the waitlist for early access to the incubator.
            Limited spots for the founding families alpha cohort.
          </p>

          <form className="flex flex-col md:flex-row gap-4 max-w-md mx-auto relative z-10">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 bg-slate-950/50 border border-slate-700 text-white px-6 py-4 rounded-full focus:outline-none focus:border-cyan-500 transition-colors"
            />
            <button className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-full hover:shadow-lg hover:shadow-cyan-500/25 transition-all">
              Join Waitlist
            </button>
          </form>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="border-t border-white/5 py-12 text-center text-slate-600 text-sm">
        <p>&copy; {new Date().getFullYear()} Legacy Wealth Ecosystem. All rights reserved.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="group p-8 rounded-3xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-colors relative overflow-hidden">
      <div className="absolute top-0 right-0 p-32 bg-cyan-500/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="relative z-10">
        <div className="mb-6 p-4 bg-slate-950 rounded-2xl w-fit border border-white/10 group-hover:border-white/20 transition-colors">
          {icon}
        </div>
        <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
        <p className="text-slate-400 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
