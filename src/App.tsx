import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.log(error);
      return initialValue;
    }
  });
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.log(error);
    }
  };
  return [storedValue, setValue] as const;
}

import HistoryMode from './HistoryMode';
import Level1Python from './Level1Python';

type AmbientNode = { osc: OscillatorNode; gain: GainNode };
type SceneKey = 'intro' | 'ship' | 'galaxy' | 'popup' | 'history' | 'level1';

const NUM_PARTICLES = 50;

const SHIP_FIRST = `>> You are inside the vessel...
>> Systems initializing...`;

const SHIP_SECOND = `${SHIP_FIRST}

>> Navigation: Offline
>> Engine: Standby
>> Awaiting Command...`;

const SHIP_CMD = `${SHIP_SECOND}

>> Command received...
>> Activating engine...`;

type Planet = {
  id: number; name: string; img: string; desc: string;
  unlocked: boolean; x: number; y: number; color: string;
  orbitDur: number; orbitR: number;
};

const PLANETS: Planet[] = [
  { id: 0, name: 'Code Base Alpha', img: '/planet1.png', desc: 'Learn basics of UI & Buttons', unlocked: true, x: 30, y: 35, color: '#a78bfa', orbitDur: 14, orbitR: 4 },
  { id: 1, name: 'Logic Nebula', img: '/planet2.png', desc: 'Variables & Data Types', unlocked: false, x: 58, y: 18, color: '#6b21a8', orbitDur: 18, orbitR: 5 },
  { id: 2, name: 'Function Star', img: '/planet3.png', desc: 'Functions & Loops', unlocked: false, x: 80, y: 45, color: '#4c1d95', orbitDur: 16, orbitR: 3 },
  { id: 3, name: 'Array Galaxy', img: '/planet4.png', desc: 'Arrays & Objects', unlocked: false, x: 22, y: 68, color: '#3b0764', orbitDur: 20, orbitR: 6 },
  { id: 4, name: 'Async Void', img: '/planet5.png', desc: 'Events & Callbacks', unlocked: false, x: 62, y: 72, color: '#581c87', orbitDur: 17, orbitR: 4 },
  { id: 5, name: 'API Horizon', img: '/planet6.png', desc: 'Fetch & APIs', unlocked: false, x: 45, y: 50, color: '#3b0764', orbitDur: 22, orbitR: 7 },
];

/* ── SVG Icon Library ── */
const Icons = {
  Planet: ({ size = 24, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.5" />
      <ellipse cx="12" cy="12" rx="11.5" ry="4" stroke="currentColor" strokeWidth="1.5" transform="rotate(-20 12 12)" />
      <circle cx="9" cy="9" r="1.5" fill="currentColor" opacity="0.4" />
    </svg>
  ),
  Rocket: ({ size = 24, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C12 2 8 7 8 13V14L6 16H4L6 18H8V20L10 22H14L16 20V18H18L20 16H18L16 14V13C16 7 12 2 12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="12" cy="13" r="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 19L6 22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M15 19L18 22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  Star: ({ size = 24, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2L14.4 9.6H22L16 14.4L18.4 22L12 17.2L5.6 22L8 14.4L2 9.6H9.6L12 2Z" />
    </svg>
  ),
  Lock: ({ size = 20, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="16" r="1.5" fill="currentColor" />
    </svg>
  ),
  Music: ({ size = 20, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M9 18V5l12-2v13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="18" cy="16" r="3" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  Volume: ({ size = 20, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  Play: ({ size = 20, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  ),
  Camera: ({ size = 20, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  Twitter: ({ size = 20, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  Discord: ({ size = 20, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  ),
  Map: ({ size = 20, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <line x1="8" y1="2" x2="8" y2="18" stroke="currentColor" strokeWidth="1.8" />
      <line x1="16" y1="6" x2="16" y2="22" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  ),
  Zap: ({ size = 20, className = '' }: { size?: number; className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  ),
};

function makeStars(n: number) {
  return Array.from({ length: n }, (_, id) => {
    const s = (id * 16807) % 2147483647;
    const r = (o: number) => ((s + o * 48271) % 2147483647) / 2147483647;
    return { id, x: r(3) * 100, y: r(8) * 100, sz: 0.8 + r(13) * 2.2, op: 0.3 + r(21) * 0.7, dur: 7 + r(34) * 9, delay: r(55) * 6 };
  });
}

function StarField({ parallax = false, speed = 1 }: { parallax?: boolean; speed?: number }) {
  const stars = useMemo(() => makeStars(120), []);
  return (
    <motion.div
      className="absolute inset-0 z-[2] overflow-hidden pointer-events-none"
      animate={parallax ? { x: [-6 * speed, 6 * speed, -6 * speed], y: [-3 * speed, 4 * speed, -3 * speed] } : {}}
      transition={parallax ? { duration: 22, repeat: Infinity, ease: 'easeInOut' } : {}}
    >
      {stars.map((s) => (
        <motion.span
          key={s.id} className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.sz, height: s.sz, opacity: s.op, boxShadow: '0 0 8px rgba(196,181,253,0.75)' }}
          animate={{ opacity: [s.op * 0.35, s.op, s.op * 0.45] }}
          transition={{ duration: 3.5, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </motion.div>
  );
}

const Particles = () => {
  const [ps, setPs] = useState<Array<{ id: number; x: number; y: number; sz: number; dur: number; delay: number }>>([]);
  useEffect(() => {
    setPs(Array.from({ length: NUM_PARTICLES }, (_, i) => ({ id: i, x: Math.random() * 100, y: Math.random() * 100 + 100, sz: Math.random() * 4 + 1, dur: Math.random() * 10 + 10, delay: Math.random() * 5 })));
  }, []);
  return (
    <div className="absolute inset-0 z-10 overflow-hidden pointer-events-none">
      {ps.map((p) => (
        <motion.div key={p.id} className="absolute rounded-full bg-purple-400 opacity-60"
          style={{ width: p.sz, height: p.sz, left: `${p.x}%`, top: `${p.y}%`, boxShadow: `0 0 ${p.sz * 2}px ${p.sz}px rgba(168,85,247,0.8)` }}
          animate={{ y: [0, -1200], x: [0, (Math.random() - 0.5) * 200], opacity: [0, 0.8, 0] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'linear' }}
        />
      ))}
    </div>
  );
};

/* ============ SCREEN 1: INTRO / PORTAL ============ */
function IntroScene({ clicked, onEnter, onLeaderboard }: { clicked: boolean; onEnter: () => void; onLeaderboard: () => void }) {
  return (
    <motion.section className="relative w-screen h-screen overflow-hidden bg-black select-none" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.2, delay: 0.2 } }}>
      <motion.div className="absolute inset-0 z-0 origin-center" animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}>
        <img src="/background.jpg" alt="" className="object-cover object-center w-full h-full" />
      </motion.div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)] mix-blend-multiply pointer-events-none" />
      <Particles />

      <AnimatePresence>
        {!clicked && (
          <motion.div className="absolute inset-0 z-30" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.6 } }}>
            {/* ── Navbar ── */}
            <motion.nav
              className="absolute top-4 left-1/2 -translate-x-1/2 w-[95%] max-w-[1450px] flex items-center justify-between px-6 py-3 rounded-2xl border border-purple-500/20 bg-[#0d0620]/60 backdrop-blur-md shadow-[0_0_30px_rgba(147,51,234,0.15)]"
              initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }}
            >
              <div className="flex items-center gap-3">
                <motion.div
                  className="text-purple-400 drop-shadow-[0_0_8px_rgba(217,70,239,0.9)]"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                >
                  <Icons.Planet size={30} />
                </motion.div>
                <div className="leading-none">
                  <div className="text-lg font-extrabold tracking-widest text-white" style={{ fontFamily: 'var(--font-display)' }}>CODING</div>
                  <div className="text-xs font-bold text-purple-400 tracking-[0.35em]" style={{ fontFamily: 'var(--font-display)' }}>UNIVERSE</div>
                </div>
              </div>
              <div className="items-center hidden gap-8 text-xs font-bold tracking-widest md:flex" style={{ fontFamily: 'var(--font-display)' }}>
                <a className="text-white relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-0.5 after:bg-purple-500 after:shadow-[0_0_8px_rgba(217,70,239,0.9)]">HOME</a>
                <a className="text-gray-400 hover:text-white transition-colors cursor-pointer">ABOUT</a>
                <a className="text-gray-400 hover:text-white transition-colors cursor-pointer">PLANETS</a>
                <a className="text-gray-400 hover:text-white transition-colors cursor-pointer">MISSIONS</a>
                <a className="text-gray-400 hover:text-white transition-colors cursor-pointer">ACHIEVEMENTS</a>
                <a onClick={(e) => { e.stopPropagation(); onLeaderboard(); }} className="text-gray-400 hover:text-white transition-colors cursor-pointer">LEADERBOARD</a>
              </div>
            </motion.nav>

            {/* ── Hero Text ── */}
            <motion.div className="absolute top-[28%] left-[4%] max-w-md" initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.9, delay: 0.6 }}>
              <h1 className="text-6xl md:text-7xl font-black leading-[0.9] tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
                <span className="block text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">CODING</span>
                <span className="block text-shimmer drop-shadow-[0_0_25px_rgba(217,70,239,0.6)]">UNIVERSE</span>
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-gray-200/90 drop-shadow-[0_0_10px_rgba(0,0,0,0.9)] arabic" dir="rtl" style={{ fontFamily: 'var(--font-arabic)' }}>
                رحلة ملحمية في الفضاء لتعلم البرمجة<br />أكمل المهام، اكتشف الكواكب، وكن أفضل مبرمج!
              </p>
              <div className="flex items-center max-w-xs gap-3 my-6">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-purple-400/60 to-purple-400/60" />
                <span className="text-lg text-purple-300">✦</span>
                <div className="flex-1 h-px bg-gradient-to-l from-transparent via-purple-400/60 to-purple-400/60" />
              </div>
              <motion.button
                type="button"
                onClick={(e) => { e.stopPropagation(); onEnter(); }}
                className="inline-flex items-center gap-3 px-10 py-4 font-bold tracking-widest text-white transition-transform border cursor-pointer rounded-2xl border-purple-400/60 bg-gradient-to-r from-purple-600/40 to-fuchsia-600/40 backdrop-blur-md shadow-[0_0_30px_rgba(147,51,234,0.4)] hover:scale-105 active:scale-95"
                style={{ fontFamily: 'var(--font-display)', fontSize: '0.8rem' }}
                animate={{ boxShadow: ['0 0 20px rgba(147,51,234,0.4)', '0 0 40px rgba(217,70,239,0.7)', '0 0 20px rgba(147,51,234,0.4)'] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Icons.Zap size={18} className="text-purple-200" />
                TAP TO ENTER
              </motion.button>
            </motion.div>

            {/* ── Bottom-left social icons ── */}
            <motion.div className="absolute flex items-center gap-3 bottom-6 left-6" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.9 }}>
              {[
                { icon: <Icons.Discord size={18} />, label: 'Discord' },
                { icon: <Icons.Twitter size={18} />, label: 'Twitter' },
                { icon: <Icons.Play size={18} />, label: 'Play' },
                { icon: <Icons.Camera size={18} />, label: 'Camera' },
              ].map(({ icon, label }, i) => (
                <motion.div
                  key={i}
                  className="flex items-center justify-center text-purple-300 transition-colors border w-11 h-11 rounded-xl border-purple-500/30 bg-[#0d0620]/60 backdrop-blur-md hover:bg-purple-500/20 hover:text-white cursor-pointer"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  title={label}
                >
                  {icon}
                </motion.div>
              ))}
            </motion.div>

            {/* ── Scroll indicator ── */}
            <motion.div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 1.1 }}>
              <motion.div className="flex justify-center w-6 h-10 pt-2 border-2 rounded-full border-purple-400/60" animate={{ y: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}>
                <motion.div className="w-1 h-2 bg-purple-300 rounded-full" animate={{ y: [0, 6, 0], opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }} />
              </motion.div>
              <span className="text-purple-300/80 text-xs tracking-[0.35em] font-semibold" style={{ fontFamily: 'var(--font-display)' }}>SCROLL TO BEGIN</span>
            </motion.div>

            {/* ── Sound controls (bottom-right) ── */}
            <motion.div className="absolute flex items-center gap-2 px-4 py-2 border bottom-6 right-6 rounded-xl border-purple-500/30 bg-[#0d0620]/60 backdrop-blur-md" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.9 }}>
              <motion.span
                className="text-purple-300"
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Icons.Music size={18} />
              </motion.span>
              <span className="text-purple-300"><Icons.Volume size={18} /></span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
        <motion.div className="absolute rounded-full pointer-events-none mix-blend-screen" style={{ width: '25vmax', height: '25vmax', background: 'conic-gradient(from 0deg, transparent 0%, rgba(217,70,239,0.5) 25%, transparent 50%, rgba(147,51,234,0.5) 75%, transparent 100%)', filter: 'blur(15px)' }}
          animate={clicked ? { scale: [1, 15], opacity: [1, 1, 0], rotate: [0, 720] } : { rotate: [0, 360] }}
          transition={clicked ? { duration: 2.5, ease: 'easeIn' } : { duration: 8, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div className="absolute rounded-full bg-[radial-gradient(circle,rgba(217,70,239,0.8)_0%,rgba(147,51,234,0.4)_40%,transparent_70%)] mix-blend-screen" style={{ width: '30vmax', height: '40vmax', filter: 'blur(40px)' }}
          animate={clicked ? { scale: [1, 10], opacity: [1, 1, 0] } : { scale: [1, 1.1, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={clicked ? { duration: 2.5, ease: 'easeIn' } : { duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div className="absolute bg-white rounded-full mix-blend-screen" style={{ width: '10vmax', height: '15vmax', filter: 'blur(30px)' }}
          animate={clicked ? { scale: [1, 20], opacity: [1, 1, 0] } : { scale: [1, 1.02, 1], opacity: [0.85, 1, 0.85] }}
          transition={clicked ? { duration: 2, ease: 'easeIn' } : { duration: 0.2, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        />
      </div>
      <motion.div className="absolute inset-0 z-10 pointer-events-none opacity-30" style={{ background: 'radial-gradient(ellipse at bottom, rgba(168,85,247,0.3) 0%, transparent 80%)' }} animate={{ opacity: [0.2, 0.4, 0.2] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} />
      <AnimatePresence>{clicked && <motion.div className="absolute inset-0 z-50 pointer-events-none bg-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.5, delay: 1 }} />}</AnimatePresence>
    </motion.section>
  );
}

/* ============ SCREEN 2: SPACESHIP COCKPIT ============ */
function CockpitStars({ warp }: { warp: boolean }) {
  const stars = useMemo(() => makeStars(90), []);
  return (
    <div className="absolute inset-0 z-[2] overflow-hidden pointer-events-none">
      {stars.map((s) => (
        <motion.span key={s.id} className="absolute left-1/2 top-1/2 rounded-full bg-white mix-blend-screen"
          style={{ width: warp ? Math.max(1, s.sz * 0.45) : s.sz, height: warp ? s.sz * 34 : s.sz, marginLeft: `${s.x - 50}vw`, marginTop: `${s.y - 50}vh`, opacity: s.op, background: warp ? 'linear-gradient(180deg, white, rgba(147,197,253,0.65), transparent)' : 'white', boxShadow: '0 0 12px rgba(196,181,253,0.9)' }}
          animate={warp ? { x: [(s.x - 50) * 0.2, (s.x - 50) * 9], y: [(s.y - 50) * 0.2, (s.y - 50) * 7], opacity: [0, 1, 0], scaleY: [0.25, 2.8, 0.5] } : { y: ['-12vh', '16vh'], opacity: [s.op * 0.35, s.op, s.op * 0.45] }}
          transition={warp ? { duration: 0.55 + (s.id % 8) * 0.05, repeat: Infinity, delay: (s.id % 12) * 0.02, ease: 'linear' } : { duration: s.dur, delay: s.delay, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* 
function CockpitTerminal({ text, ready, warp }: { text: string; ready: boolean; warp: boolean }) {
  return (
    <motion.div className="absolute z-40 w-[min(620px,calc(100vw-32px))] bottom-7 left-6 rounded-2xl border border-fuchsia-400/40 bg-[#050512]/55 px-5 py-4 shadow-[0_0_30px_rgba(168,85,247,0.28)] backdrop-blur-xl"
      initial={{ y: 28, opacity: 0, filter: 'blur(10px)' }}
      animate={{ y: 0, opacity: warp ? 0.58 : 1, filter: 'blur(0px)', boxShadow: ready ? '0 0 42px rgba(217,70,239,0.44), inset 0 0 24px rgba(59,130,246,0.12)' : '0 0 28px rgba(168,85,247,0.24), inset 0 0 16px rgba(59,130,246,0.1)' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <motion.div className="h-px mb-3 bg-gradient-to-r from-transparent via-fuchsia-300/80 to-transparent" animate={{ opacity: ready ? [0.35, 1, 0.35] : [0.25, 0.7, 0.25] }} transition={{ duration: ready ? 0.85 : 2.4, repeat: Infinity, ease: 'easeInOut' }} />
      <pre className="min-h-[128px] whitespace-pre-wrap text-[13px] leading-7 tracking-[0.08em] text-purple-100 sm:text-sm" style={{ fontFamily: 'var(--font-mono)' }}>{text}{!warp && <span className="inline-block w-2 h-5 ml-1 translate-y-1 bg-fuchsia-200 animate-pulse" />}</pre>
    </motion.div>
  );
}
*/

/* ─── Mini holographic map used inside the GPS panel ─── */
function HoloMap({ onGps, warp }: { onGps: () => void; warp: boolean }) {
  const dots = useMemo(() => [
    { x: 38, y: 42, r: 3.5, color: '#a855f7', label: 'BASE' },
    { x: 62, y: 28, r: 2.5, color: '#6b21a8', label: '' },
    { x: 78, y: 55, r: 2,   color: '#4c1d95', label: '' },
    { x: 22, y: 70, r: 2,   color: '#3b0764', label: '' },
    { x: 60, y: 72, r: 2,   color: '#581c87', label: '' },
    { x: 50, y: 52, r: 2.5, color: '#3b0764', label: '' },
  ], []);

  return (
    <motion.div
      className="relative rounded-xl overflow-hidden cursor-pointer select-none"
      style={{ width: 180, height: 130,
        background: 'radial-gradient(ellipse at 50% 110%, rgba(34,211,238,0.12) 0%, rgba(2,8,24,0.95) 70%)',
        border: '1px solid rgba(34,211,238,0.35)',
        boxShadow: '0 0 24px rgba(34,211,238,0.2), inset 0 0 20px rgba(34,211,238,0.05)',
      }}
      onClick={onGps}
      whileHover={{ scale: 1.04, boxShadow: '0 0 40px rgba(34,211,238,0.5), inset 0 0 30px rgba(34,211,238,0.12)' }}
      whileTap={{ scale: 0.97 }}
      animate={warp ? {} : {}}
    >
      {/* grid lines */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 180 130" fill="none">
        {/* horizontal grid */}
        {[26,52,78,104].map(y => <line key={y} x1="0" y1={y} x2="180" y2={y} stroke="rgba(34,211,238,0.1)" strokeWidth="0.5" />)}
        {/* vertical grid */}
        {[36,72,108,144].map(x => <line key={x} x1={x} y1="0" x2={x} y2="130" stroke="rgba(34,211,238,0.1)" strokeWidth="0.5" />)}
        {/* route path */}
        <path d="M68 55 Q90 35 112 51 Q130 62 141 72" stroke="rgba(168,85,247,0.5)" strokeWidth="1" fill="none" strokeDasharray="4 3"/>
        {/* planet dots */}
        {dots.map((d, i) => (
          <g key={i}>
            <circle cx={d.x * 1.8} cy={d.y * 1.3} r={d.r + 3} fill={d.color} opacity={0.12} />
            <circle cx={d.x * 1.8} cy={d.y * 1.3} r={d.r} fill={d.color} opacity={0.8} />
          </g>
        ))}
        {/* ship position (center pulsing) */}
        <motion.circle cx="90" cy="65" r="4" fill="rgba(34,211,238,0.9)"
          animate={{ r: [3.5, 5.5, 3.5], opacity: [0.9, 0.5, 0.9] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        />
        <circle cx="90" cy="65" r="2" fill="white" opacity="0.95" />
        {/* scanning arc */}
        <motion.path d="M 90 65 L 90 20" stroke="rgba(34,211,238,0.7)" strokeWidth="1"
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          style={{ transformOrigin: '90px 65px' }}
        />
      </svg>
      {/* scan-line overlay */}
      <motion.div className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, transparent 0%, rgba(34,211,238,0.06) 50%, transparent 100%)' }}
        animate={{ y: ['-100%', '100%'] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
      />
      {/* corner brackets */}
      {[['top-1 left-1','border-t border-l'],['top-1 right-1','border-t border-r'],['bottom-1 left-1','border-b border-l'],['bottom-1 right-1','border-b border-r']].map(([pos,brd],i) => (
        <div key={i} className={`absolute ${pos} w-3 h-3 ${brd} border-cyan-400/70`} />
      ))}
      {/* label */}
      <div className="absolute bottom-1.5 left-0 right-0 text-center" style={{ fontFamily:'var(--font-display)', fontSize:'7px', color:'rgba(34,211,238,0.7)', letterSpacing:'0.2em' }}>NAV · CHART</div>
    </motion.div>
  );
}

/* ─── Full sci-fi control panel at the bottom ─── */
function ControlPanel({ warp, onGps, onWarp, ready }: { warp: boolean; onGps: () => void; onWarp: () => void; ready: boolean }) {
  /* Gauge bar helper */
  const Gauge = ({ label, pct, color, unit = '%' }: { label: string; pct: number; color: string; unit?: string }) => (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center">
        <span style={{ fontFamily:'var(--font-display)', fontSize:'7px', color:'rgba(196,181,253,0.6)', letterSpacing:'0.15em' }}>{label}</span>
        <span style={{ fontFamily:'var(--font-display)', fontSize:'7px', color, letterSpacing:'0.1em' }}>{pct}{unit}</span>
      </div>
      <div className="h-1 rounded-full bg-white/10 overflow-hidden">
        <motion.div className="h-full rounded-full" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}99, ${color})` }}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.5 + Math.random(), repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </div>
  );

  /* Blinking status LED */
  const Led = ({ on, color }: { on: boolean; color: string }) => (
    <motion.div className="w-2 h-2 rounded-full" style={{ backgroundColor: on ? color : 'rgba(255,255,255,0.15)',
      boxShadow: on ? `0 0 6px ${color}` : 'none' }}
      animate={on ? { opacity: [1, 0.4, 1] } : {}}
      transition={{ duration: 0.9, repeat: Infinity }}
    />
  );

  return (
    /* Outer panel */
    <div className="absolute inset-x-0 bottom-0 z-30 pointer-events-none"
      style={{ height: '38vh' }}
    >
      {/* Dark gradient fade into panel */}
      <div className="absolute inset-x-0 top-0 h-16"
        style={{ background: 'linear-gradient(180deg, transparent, rgba(2,3,16,0.9))' }}
      />

      {/* Main panel bar */}
      <div className="absolute inset-x-0 bottom-0"
        style={{
          height: '30vh',
          background: 'linear-gradient(180deg, rgba(4,6,24,0.88) 0%, rgba(2,2,12,0.98) 100%)',
          borderTop: '1px solid rgba(147,51,234,0.3)',
          boxShadow: 'inset 0 8px 30px rgba(147,51,234,0.08), 0 -4px 20px rgba(147,51,234,0.12)',
        }}
      >
        {/* top accent line */}
        <motion.div className="absolute top-0 inset-x-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(147,51,234,0.6) 20%, rgba(34,211,238,0.8) 50%, rgba(147,51,234,0.6) 80%, transparent 100%)' }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        <div className="relative h-full flex items-stretch px-4 md:px-8 gap-3 md:gap-5 pt-3 pb-3 pointer-events-auto">

          {/* ── LEFT PANEL: engine + shields ── */}
          <div className="flex flex-col justify-between gap-2 min-w-[120px] md:min-w-[150px]"
            style={{ borderRight: '1px solid rgba(147,51,234,0.2)', paddingRight: '12px' }}
          >
            <div style={{ fontFamily:'var(--font-display)', fontSize:'8px', color:'rgba(168,85,247,0.6)', letterSpacing:'0.25em' }}>SYS STATUS</div>
            <div className="flex flex-col gap-1.5">
              {[
                { label:'ENGINE',  pct: warp ? 98 : 42,  color:'#22d3ee' },
                { label:'SHIELDS', pct: 87,               color:'#a855f7' },
                { label:'FUEL',    pct: warp ? 61 : 75,  color:'#4ade80' },
                { label:'THRUST',  pct: warp ? 100 : 18, color:'#f59e0b' },
              ].map(g => <Gauge key={g.label} {...g} />)}
            </div>
            <div className="flex items-center gap-2">
              <Led on color="#22d3ee" />
              <Led on={warp} color="#f59e0b" />
              <Led on={ready} color="#a855f7" />
              <Led on={false} color="#ef4444" />
              <span style={{ fontFamily:'var(--font-display)', fontSize:'6px', color:'rgba(196,181,253,0.4)', letterSpacing:'0.1em' }}>LEDS</span>
            </div>
          </div>

          {/* ── CENTER-LEFT: terminal readout ── */}
          <div className="flex-1 flex flex-col justify-between gap-1.5"
            style={{ borderRight: '1px solid rgba(147,51,234,0.15)', paddingRight: '12px', minWidth: 0 }}
          >
            <div className="flex items-center justify-between">
              <span style={{ fontFamily:'var(--font-display)', fontSize:'8px', color:'rgba(168,85,247,0.6)', letterSpacing:'0.25em' }}>SHIP LOG</span>
              <motion.span style={{ fontFamily:'var(--font-display)', fontSize:'7px', color:'#22d3ee' }}
                animate={{ opacity: [1,0.3,1] }} transition={{ duration: 1.1, repeat: Infinity }}>
                ● LIVE
              </motion.span>
            </div>
            {/* Status lines */}
            <div className="flex flex-col gap-1" style={{ fontFamily:'var(--font-mono)', fontSize:'10px', color:'rgba(168,85,247,0.75)' }}>
              {[
                `SYS  CORE  ··· ${warp ? 'WARP_MODE' : ready ? 'READY' : 'STANDBY'}`,
                `NAV  CHART ··· ${warp ? 'LOCKED' : 'ACTIVE'}`,
                `ENG  OUT   ··· ${warp ? '98.2%' : '42.1%'}`,
                `SHD  LAYER ··· 87.4%`,
              ].map((l, i) => (
                <motion.div key={i} className="truncate" animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}>{l}</motion.div>
              ))}
            </div>
            {/* Warp activate button */}
            <AnimatePresence>
              {ready && !warp && (
                <motion.button
                  type="button" onClick={onWarp}
                  className="pointer-events-auto mt-1 px-3 py-1.5 rounded-lg font-bold tracking-widest text-white cursor-pointer"
                  style={{
                    fontFamily:'var(--font-display)', fontSize:'8px',
                    background: 'linear-gradient(135deg, rgba(217,70,239,0.5), rgba(147,51,234,0.4))',
                    border: '1px solid rgba(217,70,239,0.5)',
                  }}
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0,
                    boxShadow: ['0 0 10px rgba(217,70,239,0.4)', '0 0 22px rgba(217,70,239,0.7)', '0 0 10px rgba(217,70,239,0.4)'],
                  }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ boxShadow: { duration: 1.2, repeat: Infinity } }}
                >
                  ⚡ ENGAGE WARP
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* ── CENTER: holographic minimap + GPS button ── */}
          <div className="flex flex-col items-center justify-center gap-2 px-2 md:px-4">
            {/* label above map */}
            <div className="flex items-center gap-2">
              <motion.div className="w-1.5 h-1.5 rounded-full bg-cyan-400"
                animate={{ opacity:[1,0.3,1] }} transition={{ duration:0.8, repeat:Infinity }}
              />
              <span style={{ fontFamily:'var(--font-display)', fontSize:'8px', color:'rgba(34,211,238,0.8)', letterSpacing:'0.25em' }}>GALAXY NAVIGATION</span>
              <motion.div className="w-1.5 h-1.5 rounded-full bg-cyan-400"
                animate={{ opacity:[1,0.3,1] }} transition={{ duration:0.8, repeat:Infinity, delay:0.4 }}
              />
            </div>
            {/* The map itself — clicking it triggers GPS nav */}
            <HoloMap onGps={onGps} warp={warp} />
            {/* GPS button BELOW the map */}
            <motion.button
              type="button" aria-label="Open Galaxy Map"
              onClick={onGps}
              className="pointer-events-auto flex items-center gap-2 px-5 py-1.5 rounded-lg text-white cursor-pointer"
              style={{
                fontFamily:'var(--font-display)', fontSize:'9px', letterSpacing:'0.2em',
                background: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(59,130,246,0.15))',
                border: '1px solid rgba(34,211,238,0.5)',
              }}
              animate={{
                boxShadow: ['0 0 12px rgba(34,211,238,0.3)', '0 0 24px rgba(34,211,238,0.6)', '0 0 12px rgba(34,211,238,0.3)'],
              }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
                <line x1="8" y1="2" x2="8" y2="18" stroke="currentColor" strokeWidth="2"/>
                <line x1="16" y1="6" x2="16" y2="22" stroke="currentColor" strokeWidth="2"/>
              </svg>
              OPEN MAP
            </motion.button>
          </div>

          {/* ── CENTER-RIGHT: coordinates + velocity ── */}
          <div className="flex flex-col justify-between gap-2 flex-1"
            style={{ borderLeft: '1px solid rgba(147,51,234,0.15)', paddingLeft: '12px', minWidth: 0 }}
          >
            <div style={{ fontFamily:'var(--font-display)', fontSize:'8px', color:'rgba(168,85,247,0.6)', letterSpacing:'0.25em' }}>COORDINATES</div>
            <div className="flex flex-col gap-1.5" style={{ fontFamily:'var(--font-mono)', fontSize:'10px' }}>
              {[
                { label:'X', val: warp ? '4721.9' : '4718.3', color:'#22d3ee' },
                { label:'Y', val: warp ? '-832.1' : '-830.6', color:'#a855f7' },
                { label:'Z', val: warp ? '1204.7' : '1202.1', color:'#4ade80' },
              ].map(({ label, val, color }) => (
                <motion.div key={label} className="flex items-center gap-2"
                  animate={{ opacity: [0.8, 1, 0.8] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                >
                  <span style={{ color:'rgba(196,181,253,0.5)', width:12 }}>{label}</span>
                  <span style={{ color, letterSpacing:'0.05em' }}>{val}</span>
                </motion.div>
              ))}
            </div>
            <div className="flex flex-col gap-1">
              <Gauge label="VELOCITY" pct={warp ? 100 : 24} color="#22d3ee" unit=" c" />
              <Gauge label="RANGE" pct={warp ? 88 : 51} color="#f59e0b" unit=" AU" />
            </div>
          </div>

          {/* ── RIGHT PANEL: alerts + controls ── */}
          <div className="flex flex-col justify-between gap-2 min-w-[110px] md:min-w-[140px]"
            style={{ borderLeft: '1px solid rgba(147,51,234,0.2)', paddingLeft: '12px' }}
          >
            <div style={{ fontFamily:'var(--font-display)', fontSize:'8px', color:'rgba(168,85,247,0.6)', letterSpacing:'0.25em' }}>ALERTS</div>
            <div className="flex flex-col gap-1.5">
              {[
                { label:'HULL', status:'NOMINAL', ok:true },
                { label:'LIFE SUPPORT', status:'ACTIVE', ok:true },
                { label:'WEAPONS', status:'OFFLINE', ok:false },
                { label:'SHIELDS', status:'CHARGED', ok:true },
              ].map(({ label, status, ok }) => (
                <div key={label} className="flex items-center justify-between gap-2">
                  <span style={{ fontFamily:'var(--font-display)', fontSize:'7px', color:'rgba(196,181,253,0.5)', letterSpacing:'0.08em' }}>{label}</span>
                  <div className="flex items-center gap-1">
                    <Led on={ok} color={ok ? '#4ade80' : '#ef4444'} />
                    <span style={{ fontFamily:'var(--font-display)', fontSize:'6px', color: ok ? '#4ade80' : '#ef444488', letterSpacing:'0.08em' }}>{status}</span>
                  </div>
                </div>
              ))}
            </div>
            {/* tiny button row */}
            <div className="grid grid-cols-3 gap-1">
              {['SYS','COM','DEF'].map((lbl, i) => (
                <motion.div key={lbl}
                  className="rounded-md flex items-center justify-center"
                  style={{ height:22, background:'rgba(147,51,234,0.15)', border:'1px solid rgba(147,51,234,0.3)',
                    fontFamily:'var(--font-display)', fontSize:'6px', color:'rgba(196,181,253,0.6)', letterSpacing:'0.1em' }}
                  animate={{ borderColor: ['rgba(147,51,234,0.3)','rgba(147,51,234,0.6)','rgba(147,51,234,0.3)'] }}
                  transition={{ duration: 2 + i * 0.3, repeat: Infinity }}
                >{lbl}</motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* bottom micro bar */}
        <div className="absolute bottom-0 inset-x-0 h-1"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(168,85,247,0.4) 30%, rgba(34,211,238,0.6) 50%, rgba(168,85,247,0.4) 70%, transparent)' }}
        />
      </div>
    </div>
  );
}

function SpaceshipScene({ onGps, onWarp }: { onGps: () => void; onWarp: () => void }) {
  const [target, setTarget] = useState('');
  const [typed, setTyped] = useState('');
  const [ready, setReady] = useState(false);
  const [warp, setWarp] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setTarget(SHIP_FIRST), 1000);
    const t2 = setTimeout(() => setTarget(SHIP_SECOND), 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    if (!target || typed.length >= target.length) return;
    const iv = setInterval(() => setTyped((c) => target.slice(0, Math.min(target.length, c.length + 1))), 24);
    return () => clearInterval(iv);
  }, [target, typed.length]);

  useEffect(() => { if (typed === SHIP_SECOND) setReady(true); }, [typed]);

  const handleCockpit = () => {
    if (!ready || warp) return;
    setReady(false); setTarget(SHIP_CMD);
    setTimeout(() => { setWarp(true); onWarp(); }, 520);
  };

  return (
    <motion.section className="relative w-screen h-screen overflow-hidden bg-black select-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: 'blur(12px)', transition: { duration: 0.45 } }}>
      {/* ── Background image ── */}
      <motion.div className="absolute inset-0 z-0 origin-center"
        animate={warp ? { scale: 1.28, filter: 'brightness(1.45) saturate(1.35) blur(2px)' } : { scale: [1.03, 1.06, 1.03] }}
        transition={warp ? { duration: 1.15, ease: 'easeIn' } : { duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(19,24,58,0.65),rgba(0,0,0,0.98)_80%)]" />
        <img src="/spaceship-cockpit.jpg" alt="" className="absolute inset-0 object-cover object-center w-full h-full opacity-90" />
      </motion.div>

      <CockpitStars warp={warp} />

      {/* ── HUD vignette ── */}
      <div className="absolute inset-0 z-[4] pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.06)_45%,rgba(0,0,0,0.72)_100%)]" />

      {/* ── Cockpit window frame ── */}
      <motion.div
        className="absolute left-1/2 top-[5%] z-10 h-[55vh] w-[78vw] -translate-x-1/2 rounded-[48%] border border-cyan-200/10 pointer-events-none"
        style={{ boxShadow: 'inset 0 0 60px rgba(96,165,250,0.08), 0 0 80px rgba(126,34,206,0.18)' }}
        animate={{ opacity: warp ? [0.28, 0.85, 0.32] : [0.22, 0.45, 0.22] }}
        transition={{ duration: warp ? 0.32 : 3.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* ── Corner HUD brackets ── */}
      {[['top-[6%] left-[13%]','border-t-2 border-l-2'],['top-[6%] right-[13%]','border-t-2 border-r-2'],['top-[58%] left-[13%]','border-b-2 border-l-2'],['top-[58%] right-[13%]','border-b-2 border-r-2']].map(([pos, brd], i) => (
        <motion.div key={i} className={`absolute z-10 w-6 h-6 ${pos} ${brd} border-cyan-300/30 pointer-events-none`}
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 2.5, delay: i * 0.3, repeat: Infinity }}
        />
      ))}

      {/* ── Top-left ship info HUD ── */}
      <motion.div
        className="absolute top-4 left-5 z-20 pointer-events-none"
        initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.5 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <motion.div className="w-2 h-2 rounded-full bg-purple-400"
            animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.1, repeat: Infinity }}
          />
          <span style={{ fontFamily:'var(--font-display)', fontSize:'9px', color:'rgba(168,85,247,0.7)', letterSpacing:'0.3em' }}>VESSEL · ALPHA-7</span>
        </div>
        <div style={{ fontFamily:'var(--font-mono)', fontSize:'9px', color:'rgba(147,197,253,0.5)', lineHeight: 1.7 }}>
          CLASS: EXPLORER·MK3<br/>
          STATUS: {ready ? 'READY FOR WARP' : warp ? 'WARP ENGAGED' : 'INITIALIZING'}
        </div>
      </motion.div>

      {/* ── Top-right speed HUD ── */}
      <motion.div
        className="absolute top-4 right-5 z-20 text-right pointer-events-none"
        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.6 }}
      >
        <div className="flex items-center justify-end gap-2 mb-1">
          <span style={{ fontFamily:'var(--font-display)', fontSize:'9px', color:'rgba(34,211,238,0.7)', letterSpacing:'0.3em' }}>SPEED</span>
          <motion.div className="w-2 h-2 rounded-full bg-cyan-400"
            animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.8, repeat: Infinity }}
          />
        </div>
        <motion.div
          style={{ fontFamily:'var(--font-display)', fontSize:'20px', color:'rgba(34,211,238,0.9)', letterSpacing:'0.05em' }}
          animate={{ opacity: [0.8, 1, 0.8] }} transition={{ duration: 1.5, repeat: Infinity }}
        >
          {warp ? '0.98' : '0.24'} <span style={{ fontSize:'9px', opacity:0.6 }}>c</span>
        </motion.div>
      </motion.div>

      {/* ── Cockpit side shadows ── */}
      <div className="absolute inset-x-0 top-0 z-20 h-[18vh] bg-[linear-gradient(180deg,rgba(0,0,0,0.92),rgba(7,8,26,0.4),transparent)] pointer-events-none" />
      <div className="absolute left-0 top-0 z-20 h-full w-[22vw] bg-[linear-gradient(90deg,rgba(0,0,0,0.94),rgba(15,10,32,0.76),transparent)] pointer-events-none" style={{ clipPath: 'polygon(0 0, 86% 0, 56% 100%, 0 100%)' }} />
      <div className="absolute right-0 top-0 z-20 h-full w-[22vw] bg-[linear-gradient(270deg,rgba(0,0,0,0.94),rgba(15,10,32,0.76),transparent)] pointer-events-none" style={{ clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 44% 100%)' }} />

      {/* ── Full control panel (replaces old dashboard) ── */}
      <ControlPanel warp={warp} onGps={onGps} onWarp={handleCockpit} ready={ready} />

      {/* ── Terminal log (left side, moved up to not overlap panel) ── */}
      <AnimatePresence>
        {target && (
          <motion.div
            className="absolute z-40 w-[min(400px,calc(100vw-32px))] bottom-[40vh] left-6 rounded-xl border border-fuchsia-400/30 bg-[#050512]/70 px-4 py-3 shadow-[0_0_24px_rgba(168,85,247,0.2)] backdrop-blur-xl pointer-events-none"
            initial={{ y: 20, opacity: 0, filter: 'blur(8px)' }}
            animate={{ y: 0, opacity: warp ? 0.5 : 1, filter: 'blur(0px)',
              boxShadow: ready ? '0 0 32px rgba(217,70,239,0.35)' : '0 0 20px rgba(168,85,247,0.18)' }}
            transition={{ duration: 0.5 }}
          >
            <motion.div className="h-px mb-2 bg-gradient-to-r from-transparent via-fuchsia-300/60 to-transparent"
              animate={{ opacity: ready ? [0.4, 1, 0.4] : [0.2, 0.6, 0.2] }}
              transition={{ duration: ready ? 0.85 : 2.4, repeat: Infinity }}
            />
            <pre className="whitespace-pre-wrap text-[11px] leading-6 tracking-[0.07em] text-purple-100" style={{ fontFamily:'var(--font-mono)' }}>
              {typed}{!warp && <span className="inline-block w-1.5 h-4 ml-1 translate-y-0.5 bg-fuchsia-200 animate-pulse" />}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>

      {/* invisible warp tap zone over viewport */}
      {ready && !warp && <button type="button" aria-label="Activate" onClick={handleCockpit} className="absolute left-1/2 top-[5%] z-50 h-[55vh] w-[78vw] -translate-x-1/2 cursor-pointer rounded-[48%] opacity-0" />}

      {/* ── Warp flash ── */}
      <AnimatePresence>{warp && <motion.div className="absolute inset-0 z-[60] pointer-events-none bg-white mix-blend-screen" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.8, 0.08, 0.32, 0] }} transition={{ duration: 1.2, ease: 'easeInOut' }} />}</AnimatePresence>
      <motion.div className="absolute inset-0 z-[70] pointer-events-none bg-black" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.1, ease: 'easeOut' }} />
      <motion.div className="absolute left-0 top-0 z-[71] h-1/2 w-full bg-black pointer-events-none" initial={{ y: 0 }} animate={{ y: '-105%' }} transition={{ duration: 1.35, delay: 0.12, ease: [0.76, 0, 0.24, 1] }} />
      <motion.div className="absolute bottom-0 left-0 z-[71] h-1/2 w-full bg-black pointer-events-none" initial={{ y: 0 }} animate={{ y: '105%' }} transition={{ duration: 1.35, delay: 0.12, ease: [0.76, 0, 0.24, 1] }} />
    </motion.section>
  );
}

/* ============ SCREEN 3: GALAXY MAP ============ */
function GalaxyMapScene({ onPlanet, unlockedPlanets, onLeaderboard, onHome }: { onPlanet: (p: Planet) => void; unlockedPlanets: number[]; onLeaderboard: () => void; onHome: () => void }) {
  const [showPlanets, setShowPlanets] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [hud, setHud] = useState(false);
  const [msg, setMsg] = useState('');
  const [typedMsg, setTypedMsg] = useState('');

  useEffect(() => {
    const t1 = setTimeout(() => setShowPlanets(true), 400);
    const t2 = setTimeout(() => setZoomed(true), 1300);
    const t3 = setTimeout(() => setHud(true), 2200);
    const t4 = setTimeout(() => setMsg('>> Navigating to Sector 7G...'), 2600);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (!msg || typedMsg.length >= msg.length) return;
    const iv = setInterval(() => setTypedMsg((c) => msg.slice(0, Math.min(msg.length, c.length + 1))), 22);
    return () => clearInterval(iv);
  }, [msg, typedMsg.length]);

  return (
    <motion.section className="relative w-screen h-screen overflow-hidden bg-[#02020a] select-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.4 } }}>
      
      {/* ── Epic Deep Space Background ── */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(10,5,30,1),rgba(2,1,10,1)_100%)]" />
        
        {/* Massive glowing nebula core */}
        <motion.div className="absolute top-1/2 left-1/2 w-[120vw] h-[120vw] rounded-full mix-blend-screen opacity-40 pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(147,51,234,0.3) 0%, rgba(34,211,238,0.08) 40%, transparent 70%)', transform: 'translate(-50%, -50%)', filter: 'blur(80px)' }}
          animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.45, 0.3] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        />
        
        {/* Secondary nebula bursts */}
        <motion.div className="absolute top-[10%] left-[10%] w-[60vw] h-[60vw] rounded-full mix-blend-screen opacity-30 pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.2) 0%, transparent 60%)', filter: 'blur(60px)' }}
          animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.35, 0.2] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        />
        <motion.div className="absolute bottom-[10%] right-[10%] w-[70vw] h-[70vw] rounded-full mix-blend-screen opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 60%)', filter: 'blur(70px)' }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.3, 0.15] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 5 }}
        />
      </div>

      {/* ── Multiple Star Layers for intense depth ── */}
      <div className="absolute inset-0 z-[1] opacity-60"><StarField parallax speed={0.2} /></div>
      <div className="absolute inset-0 z-[2] opacity-80"><StarField parallax speed={0.6} /></div>
      <div className="absolute inset-0 z-[3] opacity-100"><StarField parallax speed={1.2} /></div>

      {/* ── Planets ── */}
      <AnimatePresence>
        {showPlanets && (
          <div className="absolute inset-0 z-[10] pointer-events-none">
            {PLANETS.map((pl, idx) => {
              const isUnlocked = unlockedPlanets.includes(pl.id) || pl.unlocked;
              return (
                <motion.button key={pl.id} type="button" onClick={() => isUnlocked && onPlanet(pl)}
                  className={`absolute pointer-events-auto ${isUnlocked ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                  style={{ left: `${pl.x}%`, top: `${pl.y}%`, transform: 'translate(-50%, -50%)' }}
                  initial={{ scale: 0, opacity: 0, filter: 'blur(12px)' }}
                  animate={zoomed ? { scale: 1, opacity: 1, filter: 'blur(0px)' } : { scale: 0, opacity: 0, filter: 'blur(12px)' }}
                  transition={{ scale: { type: 'spring', stiffness: 120, damping: 14, delay: 0.3 + idx * 0.18 }, opacity: { delay: 0.3 + idx * 0.18 }, filter: { delay: 0.3 + idx * 0.18 } }}
                >
                  {isUnlocked && <div className="absolute inset-[-28px] rounded-full border border-purple-300/10 pointer-events-none" />}

                  <motion.div
                    className="relative rounded-full overflow-hidden"
                    style={{ width: isUnlocked ? 'min(11vmin, 88px)' : 'min(8vmin, 64px)', height: isUnlocked ? 'min(11vmin, 88px)' : 'min(8vmin, 64px)' }}
                    animate={isUnlocked ? { scale: [1, 1.08, 1] } : {}}
                    transition={isUnlocked ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.3 } : {}}
                  >
                    <img src={pl.img} alt={pl.name} className="w-full h-full object-cover" />
                    {!isUnlocked && (
                      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-1">
                        <span className="text-lg text-gray-500/80 font-bold tracking-wider" style={{ fontFamily: 'var(--font-display)' }}>???</span>
                        <Icons.Lock size={18} className="text-gray-500/80" />
                      </div>
                    )}
                    {isUnlocked && (
                      <>
                        <motion.div className="absolute inset-[-4px] rounded-full pointer-events-none" style={{ boxShadow: `0 0 28px ${pl.color}, 0 0 56px ${pl.color}55` }} animate={{ boxShadow: [`0 0 20px ${pl.color}`, `0 0 42px ${pl.color}`, `0 0 20px ${pl.color}`] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }} />
                        <div className="absolute inset-0 rounded-full pointer-events-none" style={{ boxShadow: 'inset 0 0 18px rgba(255,255,255,0.15)' }} />
                      </>
                    )}
                  </motion.div>

                  {isUnlocked && <motion.span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] tracking-widest text-purple-200/80 whitespace-nowrap font-semibold" style={{ fontFamily: 'var(--font-display)' }} animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}>{pl.name}</motion.span>}
                </motion.button>
              );
            })}
          </div>
        )}
      </AnimatePresence>

      {/* HUD Top Bar */}
      {/* HUD Bottom Right Leaderboard Button */}
      <motion.button onClick={onLeaderboard} className="absolute bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0d0620]/60 backdrop-blur-md border border-yellow-400/40 shadow-[0_0_20px_rgba(250,204,21,0.15)] text-yellow-400 font-bold tracking-widest hover:bg-yellow-400/10 transition-colors cursor-pointer"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.8, duration: 0.6 }} style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem' }}>
        <span className="text-lg drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]">🏆</span> LEADERBOARD
      </motion.button>
      {/* HUD Bottom Left Home Button */}
      <motion.button onClick={onHome} className="absolute bottom-6 left-6 z-40 flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#0d0620]/60 backdrop-blur-md border border-purple-400/40 shadow-[0_0_20px_rgba(168,85,247,0.15)] text-purple-300 font-bold tracking-widest hover:bg-purple-500/20 transition-colors cursor-pointer"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.8, duration: 0.6 }} style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem' }}>
        ◀ HOME
      </motion.button>
      <AnimatePresence>
        {hud && (
          <motion.div className="absolute top-5 left-1/2 -translate-x-1/2 z-30 w-[min(800px,calc(100vw-24px))] flex items-center justify-between px-6 py-3 rounded-2xl border border-purple-500/25 bg-[#0d0620]/55 backdrop-blur-md shadow-[0_0_30px_rgba(147,51,234,0.15)]"
            initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <div className="flex items-center gap-4">
              <motion.span className="text-purple-400" animate={{ y: [-2, 2, -2] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}>
                <Icons.Rocket size={22} />
              </motion.span>
              <div>
                <div className="text-xs text-purple-300/70 tracking-widest font-semibold" style={{ fontFamily: 'var(--font-display)' }}>PLAYER</div>
                <div className="text-sm text-white font-bold tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>Cadet</div>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                <div key={i} className={`w-3 h-3 rounded-full ${i < 1 ? 'bg-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.8)]' : 'bg-gray-700/60'}`} />
              ))}
              <span className="ml-2 text-xs text-purple-300/60 tracking-wider" style={{ fontFamily: 'var(--font-display)' }}>1/10</span>
            </div>
            <div className="flex items-center gap-2">
              <motion.span className="text-yellow-400" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}>
                <Icons.Star size={20} />
              </motion.span>
              <div>
                <div className="text-xs text-purple-300/70 tracking-widest font-semibold" style={{ fontFamily: 'var(--font-display)' }}>LEVEL</div>
                <div className="text-sm text-white font-bold" style={{ fontFamily: 'var(--font-display)' }}>1</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terminal bottom-left */}
      <AnimatePresence>
        {typedMsg && (
          <motion.div className="absolute z-40 w-[min(420px,calc(100vw-24px))] bottom-6 left-5 rounded-xl border border-fuchsia-400/35 bg-[#050512]/55 px-4 py-3 shadow-[0_0_24px_rgba(168,85,247,0.2)] backdrop-blur-lg"
            initial={{ y: 20, opacity: 0, filter: 'blur(8px)' }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }} exit={{ y: 16, opacity: 0, filter: 'blur(8px)' }} transition={{ duration: 0.4 }}
          >
            <pre className="text-[12px] leading-6 tracking-[0.06em] text-purple-100 sm:text-sm" style={{ fontFamily: 'var(--font-mono)' }}>{typedMsg}<span className="inline-block w-2 h-4 ml-1 translate-y-0.5 bg-fuchsia-200 animate-pulse" /></pre>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}

/* ============ PLANET POPUP ============ */
function PlanetPopup({ planet, onClose, onStart }: { planet: Planet; onClose: () => void; onStart: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={onClose}>
      <motion.div className="relative w-[min(480px,calc(100vw-32px))] rounded-3xl border border-purple-400/40 bg-[#0d0620]/80 p-8 shadow-[0_0_60px_rgba(147,51,234,0.3)] backdrop-blur-xl"
        initial={{ scale: 0.85, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.85, opacity: 0, y: 30 }}
        transition={{ duration: 0.4, type: 'spring', stiffness: 180, damping: 20 }} onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center mb-6">
          <motion.div className="relative rounded-full overflow-hidden" style={{ width: 'min(16vmin, 140px)', height: 'min(16vmin, 140px)' }} animate={{ scale: [1, 1.04, 1] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
            <img src={planet.img} alt={planet.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 rounded-full pointer-events-none" style={{ boxShadow: `inset 0 0 24px rgba(255,255,255,0.12), 0 0 36px ${planet.color}, 0 0 72px ${planet.color}44` }} />
          </motion.div>
        </div>
        <h2 className="text-center text-2xl font-black text-white tracking-wide mb-2" style={{ fontFamily: 'var(--font-display)' }}>{planet.name}</h2>
        <p className="text-center text-purple-200/80 text-sm tracking-wider mb-6" style={{ fontFamily: 'var(--font-body)' }}>{planet.desc}</p>
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-purple-400/50 to-purple-400/50" />
          <span className="text-purple-300 text-sm">✦</span>
          <div className="flex-1 h-px bg-gradient-to-l from-transparent via-purple-400/50 to-purple-400/50" />
        </div>
        <motion.button type="button" onClick={onStart}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white font-bold tracking-widest shadow-[0_0_30px_rgba(147,51,234,0.5)] hover:shadow-[0_0_40px_rgba(217,70,239,0.7)] transition-shadow cursor-pointer hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3"
          style={{ fontFamily: 'var(--font-display)', fontSize: '0.8rem' }}
          animate={{ boxShadow: ['0 0 20px rgba(147,51,234,0.4)', '0 0 35px rgba(217,70,239,0.6)', '0 0 20px rgba(147,51,234,0.4)'] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Icons.Rocket size={20} />
          START MISSION
        </motion.button>
        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-purple-300/50 hover:text-purple-300 transition-colors cursor-pointer text-xl w-8 h-8 flex items-center justify-center rounded-lg hover:bg-purple-500/20">✕</button>
      </motion.div>
    </motion.div>
  );
}

/* ============ LEADERBOARD MODAL ============ */
type Player = { name: string; score: number };
function LeaderboardModal({ leaderboard, setLeaderboard, onClose, onResetAll }: { leaderboard: Player[]; setLeaderboard: (val: Player[] | ((prev: Player[]) => Player[])) => void; onClose: () => void; onResetAll: () => void }) {
  const [newName, setNewName] = useState('');
  const [newPoints, setNewPoints] = useState('');

  const handleAdd = () => {
    if (!newName.trim() || !newPoints) return;
    const pts = parseInt(newPoints);
    if (isNaN(pts)) return;
    setLeaderboard(prev => {
      const copy = [...prev];
      const idx = copy.findIndex(p => p.name.toLowerCase() === newName.trim().toLowerCase());
      if (idx >= 0) copy[idx].score += pts;
      else copy.push({ name: newName.trim(), score: pts });
      return copy.sort((a, b) => b.score - a.score);
    });
    setNewName('');
    setNewPoints('');
  };

  const sorted = [...leaderboard].sort((a, b) => b.score - a.score);

  return (
    <motion.div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="relative w-[min(500px,calc(100vw-32px))] max-h-[85vh] overflow-y-auto rounded-3xl border border-yellow-400/40 bg-[#0d0620]/90 p-8 shadow-[0_0_80px_rgba(250,204,21,0.2)] scrollbar-hide"
        initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.85, y: 30 }} onClick={(e) => e.stopPropagation()}>
        
        <div className="flex justify-center mb-4">
          <motion.div animate={{ rotateY: 360 }} transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}>
            <span className="text-5xl drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]">🏆</span>
          </motion.div>
        </div>
        
        <h2 className="text-center text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500 tracking-widest mb-6" style={{ fontFamily: 'var(--font-display)' }}>LEADERBOARD</h2>
        
        <div className="flex flex-col gap-3 mb-8">
          {sorted.length === 0 && <div className="text-center text-gray-400 text-sm italic">No cadets on the board yet!</div>}
          {sorted.map((p, i) => {
            let rankStyle = "bg-white/5 border-white/10 text-white";
            let icon = "";
            if (i === 0) { rankStyle = "bg-yellow-500/20 border-yellow-400/60 shadow-[0_0_15px_rgba(250,204,21,0.3)] text-yellow-300"; icon = "🥇"; }
            else if (i === 1) { rankStyle = "bg-gray-300/20 border-gray-300/60 shadow-[0_0_15px_rgba(209,213,219,0.3)] text-gray-200"; icon = "🥈"; }
            else if (i === 2) { rankStyle = "bg-amber-700/20 border-amber-600/60 shadow-[0_0_15px_rgba(217,119,6,0.3)] text-amber-500"; icon = "🥉"; }
            
            return (
              <motion.div key={p.name} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.1 }}
                className={`flex items-center justify-between p-4 rounded-xl border ${rankStyle}`}>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold w-6 text-center">{icon || `#${i+1}`}</span>
                  <span className="font-bold tracking-wide" style={{ fontFamily: 'var(--font-display)' }}>{p.name}</span>
                </div>
                <span className="font-mono text-lg font-black tracking-widest">{p.score} <span className="text-xs font-normal opacity-70">XP</span></span>
              </motion.div>
            );
          })}
        </div>

        {/* ADMIN PANEL */}
        <div className="mt-8 pt-6 border-t border-purple-500/30">
          <div className="text-xs font-bold text-purple-300/70 tracking-widest mb-3" style={{ fontFamily: 'var(--font-display)' }}>ADMIN: COMMAND CENTER</div>
          <div className="flex flex-col gap-3">
            <input type="text" placeholder="Cadet Name" value={newName} onChange={e => setNewName(e.target.value)}
              className="px-4 py-3 rounded-xl bg-black/50 border border-purple-500/30 text-white placeholder-purple-300/40 outline-none focus:border-purple-400 focus:shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all font-mono" />
            <input type="number" placeholder="Points to Add" value={newPoints} onChange={e => setNewPoints(e.target.value)}
              className="px-4 py-3 rounded-xl bg-black/50 border border-purple-500/30 text-white placeholder-purple-300/40 outline-none focus:border-purple-400 focus:shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all font-mono" />
            <button type="button" onClick={handleAdd}
              className="py-3 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 font-bold tracking-widest text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_30px_rgba(217,70,239,0.6)] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer">
              ADD POINTS
            </button>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <button type="button" onClick={() => setLeaderboard([])}
                className="py-2 rounded-xl bg-red-900/40 border border-red-500/30 text-red-200 font-bold tracking-widest hover:bg-red-800/60 transition-all text-xs cursor-pointer">
                CLEAR LEADERBOARD
              </button>
              <button type="button" onClick={onResetAll}
                className="py-2 rounded-xl bg-red-900/40 border border-red-500/30 text-red-200 font-bold tracking-widest hover:bg-red-800/60 transition-all text-xs cursor-pointer">
                RESET ALL DATA
              </button>
            </div>
          </div>
        </div>

        <button type="button" onClick={onClose} className="absolute top-4 right-4 text-purple-300/50 hover:text-purple-300 transition-colors cursor-pointer text-xl w-8 h-8 flex items-center justify-center rounded-lg hover:bg-purple-500/20">✕</button>
      </motion.div>
    </motion.div>
  );
}

/* ============ MAIN APP ============ */
export default function App() {
  const [scene, setScene] = useState<SceneKey>('intro');
  const [unlockedPlanets, setUnlockedPlanets] = useLocalStorage<number[]>('unlockedPlanets', [0]);
  const [leaderboard, setLeaderboard] = useLocalStorage<Player[]>('leaderboard', []);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [introClicked, setIntroClicked] = useState(false);
  const [selected, setSelected] = useState<Planet | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const ambRef = useRef<AmbientNode | null>(null);

  const getCtx = () => {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    if (!ctxRef.current) ctxRef.current = new AC();
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
    return ctxRef.current;
  };

  /** Create a simple reverb-like effect using delay nodes */
  const makeReverb = (c: AudioContext) => {
    const delay1 = c.createDelay(2);
    const delay2 = c.createDelay(2);
    const gain1 = c.createGain();
    const gain2 = c.createGain();
    delay1.delayTime.value = 0.12;
    delay2.delayTime.value = 0.22;
    gain1.gain.value = 0.28;
    gain2.gain.value = 0.18;
    delay1.connect(gain1); gain1.connect(c.destination);
    delay2.connect(gain2); gain2.connect(c.destination);
    return { delay1, delay2 };
  };

  const startAmbient = () => {
    if (ambRef.current) return;
    const c = getCtx(); if (!c) return;
    // Base drone
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(48, c.currentTime);
    g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(0.045, c.currentTime + 1.2);
    // LFO for subtle wobble
    const lfo = c.createOscillator(); const lfoGain = c.createGain();
    lfo.frequency.value = 0.15; lfoGain.gain.value = 2;
    lfo.connect(lfoGain); lfoGain.connect(o.frequency);
    o.connect(g); g.connect(c.destination); o.start(); lfo.start();
    // Second harmonic layer
    const o2 = c.createOscillator(), g2 = c.createGain();
    o2.type = 'sine'; o2.frequency.setValueAtTime(96, c.currentTime);
    g2.gain.setValueAtTime(0, c.currentTime); g2.gain.linearRampToValueAtTime(0.02, c.currentTime + 2.5);
    o2.connect(g2); g2.connect(c.destination); o2.start();
    ambRef.current = { osc: o, gain: g };
  };

  /** Portal sweep — deep sci-fi whoosh */
  const sweep = () => {
    const c = getCtx(); if (!c) return;
    const rev = makeReverb(c);
    // Main sweep tone
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(520, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(38, c.currentTime + 2.2);
    g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(0.2, c.currentTime + 0.3);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 3);
    o.connect(g); g.connect(c.destination); g.connect(rev.delay1); g.connect(rev.delay2); o.start(); o.stop(c.currentTime + 3.5);
    // Sub-bass rumble
    const sub = c.createOscillator(), subG = c.createGain();
    sub.type = 'sawtooth'; sub.frequency.setValueAtTime(32, c.currentTime);
    subG.gain.setValueAtTime(0, c.currentTime); subG.gain.linearRampToValueAtTime(0.12, c.currentTime + 0.5);
    subG.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 2.5);
    sub.connect(subG); subG.connect(c.destination); sub.start(); sub.stop(c.currentTime + 3);
  };

  /** Warp engine — deep rumble + rising sawtooth */
  const engine = () => {
    const c = getCtx(); if (!c) return;
    // Engine growl
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(42, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(280, c.currentTime + 1.2);
    g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(0.22, c.currentTime + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 1.8);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 2);
    // High-freq shimmer
    const shim = c.createOscillator(), shimG = c.createGain();
    shim.type = 'triangle'; shim.frequency.setValueAtTime(1200, c.currentTime);
    shim.frequency.exponentialRampToValueAtTime(4000, c.currentTime + 1.1);
    shimG.gain.setValueAtTime(0, c.currentTime); shimG.gain.linearRampToValueAtTime(0.06, c.currentTime + 0.2);
    shimG.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 1.4);
    shim.connect(shimG); shimG.connect(c.destination); shim.start(); shim.stop(c.currentTime + 1.6);
    if (ambRef.current) {
      ambRef.current.gain.gain.linearRampToValueAtTime(0.1, c.currentTime + 0.6);
      ambRef.current.gain.gain.linearRampToValueAtTime(0.02, c.currentTime + 2.0);
    }
  };

  const onIntroEnter = () => { if (introClicked) return; setIntroClicked(true); startAmbient(); sweep(); setTimeout(() => setScene('ship'), 2450); };
  const onGps = () => { sweep(); setTimeout(() => setScene('galaxy'), 1200); };
  const onWarp = () => { engine(); };
  const onPlanet = (p: Planet) => { setSelected(p); setScene('popup'); };
  const onStart = () => { engine(); setScene('history'); };
  const onHistoryDone = () => { setScene('level1'); };
  const closePopup = () => { setSelected(null); setScene('galaxy'); };

  return (
    <>
    <AnimatePresence mode="wait">
      {scene === 'intro' && <IntroScene key="intro" clicked={introClicked} onEnter={onIntroEnter} onLeaderboard={() => setShowLeaderboard(true)} />}
      {scene === 'ship' && <SpaceshipScene key="ship" onGps={onGps} onWarp={onWarp} />}
      {scene === 'galaxy' && <GalaxyMapScene key="galaxy" onPlanet={onPlanet} unlockedPlanets={unlockedPlanets} onLeaderboard={() => setShowLeaderboard(true)} onHome={() => setScene('intro')} />}
      {scene === 'popup' && selected && <PlanetPopup key="popup" planet={selected} onClose={closePopup} onStart={onStart} />}
      {scene === 'history' && <HistoryMode key="history" onComplete={onHistoryDone} />}
      {scene === 'level1' && <Level1Python key="level1" onComplete={() => { setUnlockedPlanets(prev => prev.includes(1) ? prev : [...prev, 1]); setScene('galaxy'); }} />}
    </AnimatePresence>
    <AnimatePresence>
      {showLeaderboard && <LeaderboardModal leaderboard={leaderboard} setLeaderboard={setLeaderboard} onClose={() => setShowLeaderboard(false)} onResetAll={() => { setLeaderboard([]); setUnlockedPlanets([0]); setShowLeaderboard(false); }} />}
    </AnimatePresence>
    </>
  );
}
