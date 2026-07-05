import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

type ScreenKey = 'travel' | 'first' | 'binary' | 'assembly' | 'fortran' | 'python';
type Chapter = { key: ScreenKey; num: string; title: string; subtitle: string; icon: string; color: string; glow: string; shortLabel: string; };

const CHAPTERS: Chapter[] = [
  { key: 'travel',   num: '1', title: 'TIME TRAVEL',          subtitle: 'The Journey Begins',         icon: '🌀', color: '#a855f7', glow: 'rgba(168,85,247,0.6)', shortLabel: 'TIME TRAVEL' },
  { key: 'first',    num: '2', title: 'THE FIRST COMPUTER',   subtitle: 'The Beginning of Everything', icon: '🖥️', color: '#f59e0b', glow: 'rgba(245,158,11,0.6)', shortLabel: 'FIRST COMPUTER' },
  { key: 'binary',   num: '3', title: 'BINARY CODE',          subtitle: 'The Language of Computers',   icon: '01', color: '#22c55e', glow: 'rgba(34,197,94,0.6)',  shortLabel: 'BINARY' },
  { key: 'assembly', num: '4', title: 'ASSEMBLY LANGUAGE',    subtitle: 'A Step Closer to Humans',     icon: '</>', color: '#22d3ee', glow: 'rgba(34,211,238,0.6)', shortLabel: 'ASSEMBLY' },
  { key: 'fortran',  num: '5', title: 'HIGH-LEVEL LANGUAGES', subtitle: 'Programming Becomes Easier',  icon: 'F',  color: '#d946ef', glow: 'rgba(217,70,239,0.6)', shortLabel: 'HIGH-LEVEL' },
  { key: 'python',   num: '6', title: 'PYTHON',               subtitle: 'Modern, Powerful, Friendly',  icon: '🐍', color: '#3b82f6', glow: 'rgba(59,130,246,0.6)', shortLabel: 'PYTHON' },
];

function useSfx() {
  const ctxRef = useRef<AudioContext | null>(null);
  const get = () => {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    if (!ctxRef.current) ctxRef.current = new AC();
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
    return ctxRef.current;
  };
  const blip = (freq = 440, dur = 0.1, type: OscillatorType = 'square', vol = 0.07) => {
    const c = get(); if (!c) return;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, c.currentTime);
    g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(vol, c.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  };
  return { blip };
}

function StarLayer({ tint = 'rgba(196,181,253,0.6)', count = 70 }: { tint?: string; count?: number }) {
  const stars = useMemo(() => Array.from({ length: count }, (_, id) => {
    const s = (id * 16807) % 2147483647;
    const r = (o: number) => ((s + o * 48271) % 2147483647) / 2147483647;
    return { id, x: r(3) * 100, y: r(8) * 100, sz: 0.8 + r(13) * 2.5, op: 0.4 + r(21) * 0.6, delay: r(55) * 6 };
  }), [count]);
  return (
    <div className="absolute inset-0 z-[1] overflow-hidden pointer-events-none">
      {stars.map((s) => (
        <motion.span key={s.id} className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.sz, height: s.sz, opacity: s.op, boxShadow: `0 0 6px ${tint}` }}
          animate={{ opacity: [s.op * 0.3, s.op, s.op * 0.4] }}
          transition={{ duration: 3.5, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

function SceneShell({ chapter, children }: { chapter: Chapter; children: React.ReactNode }) {
  return (
    <motion.section className="relative w-screen h-screen overflow-hidden bg-black select-none"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: 'blur(8px)' }} transition={{ duration: 0.5 }}
    >
      <div className="absolute inset-3 md:inset-4 rounded-3xl overflow-hidden">
        {children}
        <div className="absolute inset-0 rounded-3xl pointer-events-none" style={{ boxShadow: `inset 0 0 60px ${chapter.glow}22, inset 0 0 3px ${chapter.color}44` }} />
      </div>
    </motion.section>
  );
}

function IconBadge({ chapter }: { chapter: Chapter }) {
  return (
    <motion.div className="absolute top-6 left-6 z-40 w-16 h-16 rounded-full border-2 flex items-center justify-center font-black bg-black/60 backdrop-blur-md"
      style={{ borderColor: chapter.color, color: chapter.color, boxShadow: `0 0 20px ${chapter.glow}` }}
      initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 180, damping: 15, delay: 0.2 }}
    >
      <span className="text-2xl">{chapter.icon}</span>
    </motion.div>
  );
}

function SceneHeader({ chapter }: { chapter: Chapter }) {
  return (
    <motion.div className="absolute top-8 left-1/2 -translate-x-1/2 z-30 text-center px-4"
      initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.15 }}
    >
      <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
        <span className="text-white/50 mr-2">{chapter.num}.</span>{chapter.title}
      </h1>
      <motion.p className="mt-1 text-base md:text-lg font-semibold tracking-wide" style={{ color: chapter.color, fontFamily: 'var(--font-body)' }}
        animate={{ textShadow: [`0 0 10px ${chapter.glow}`, `0 0 25px ${chapter.glow}`, `0 0 10px ${chapter.glow}`] }}
        transition={{ duration: 2.5, repeat: Infinity }}
      >{chapter.subtitle}</motion.p>
    </motion.div>
  );
}

function ProgressDots({ activeIdx }: { activeIdx: number }) {
  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
      {CHAPTERS.map((c, i) => (
        <motion.div key={c.key} className="rounded-full"
          animate={{ width: i === activeIdx ? 22 : 6, height: 6, backgroundColor: i === activeIdx ? c.color : 'rgba(255,255,255,0.2)', boxShadow: i === activeIdx ? `0 0 12px ${c.glow}` : 'none' }}
          transition={{ duration: 0.4 }}
        />
      ))}
    </div>
  );
}

function NextButton({ label = 'NEXT →', color, onClick, bottomRight = true }: { label?: string; color: string; onClick: () => void; bottomRight?: boolean }) {
  return (
    <motion.button type="button" onClick={onClick}
      className={`z-40 inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-bold tracking-widest text-white cursor-pointer ${bottomRight ? 'absolute bottom-14 right-8' : ''}`}
      style={{ background: `linear-gradient(135deg, ${color}ee, ${color}88)`, boxShadow: `0 0 25px ${color}88, 0 4px 20px rgba(0,0,0,0.4)`, fontFamily: 'var(--font-display)', fontSize: '0.8rem' }}
      whileHover={{ scale: 1.06, boxShadow: `0 0 40px ${color}cc` }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
    >{label}</motion.button>
  );
}

function InfoCard({ children, color, glow, delay = 0 }: { children: React.ReactNode; color: string; glow: string; delay?: number }) {
  return (
    <motion.div className="rounded-2xl border bg-black/55 backdrop-blur-xl p-4"
      style={{ borderColor: color + '55', boxShadow: `0 0 30px ${glow}33` }}
      initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay, duration: 0.5 }}
    >{children}</motion.div>
  );
}


/* TIME TRAVEL */
function TimeTravel({ chapter, onNext, activeIdx }: { chapter: Chapter; onNext: () => void; activeIdx: number }) {
  return (
    <SceneShell chapter={chapter}>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,rgba(126,34,206,0.55),rgba(3,3,18,0.99)_65%)]"/>
      <StarLayer tint="rgba(217,70,239,0.7)" count={150}/>
      {Array.from({ length: 80 }).map((_, i) => {
        const angle = (i / 80) * 360 + (i % 3) * 4;
        const rad = (angle * Math.PI) / 180;
        const cx = Math.cos(rad), cy = Math.sin(rad);
        const dur = 0.55 + (i % 8) * 0.12;
        const len = 70 + (i % 5) * 30;
        const bgs = [
          'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(192,132,252,0.8) 50%, rgba(255,255,255,1) 100%)',
          'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(217,70,239,0.8) 50%, rgba(255,255,255,1) 100%)',
          'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(34,211,238,0.7) 50%, rgba(255,255,255,1) 100%)',
        ];
        return (
          <motion.div key={i} className="absolute left-1/2 top-1/2 pointer-events-none"
            style={{ height: 1 + (i % 3) * 0.8, background: bgs[i % 3], rotate: angle, transformOrigin: 'left center', width: len, filter: 'drop-shadow(0 0 4px rgba(192,132,252,0.9))' }}
            initial={{ scaleX: 0, x: 0, y: 0, opacity: 0 }}
            animate={{ scaleX: [0.1, 3, 0.1], x: [cx * 10, cx * 900], y: [cy * 10, cy * 900], opacity: [0, 1, 1, 0] }}
            transition={{ duration: dur, repeat: Infinity, ease: 'easeIn', delay: i * 0.022 }}
          />
        );
      })}
      {[50, 75, 100].map((s, i) => (
        <motion.div key={i} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ width: `${s}vmin`, height: `${s}vmin`, border: `1px solid rgba(168,85,247,${0.18 - i * 0.04})`, filter: 'blur(2px)' }}
          animate={{ rotate: i % 2 === 0 ? 360 : -360, scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 10 + i * 6, repeat: Infinity, ease: 'linear' }}
        />
      ))}
      <motion.div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[5] rounded-full"
        style={{ width: '42vmin', height: '42vmin', background: 'radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(217,70,239,0.7) 25%, rgba(147,51,234,0.4) 55%, transparent 78%)', filter: 'blur(14px)' }}
        animate={{ scale: [0.95, 1.1, 0.95], rotate: 360 }}
        transition={{ scale: { duration: 2, repeat: Infinity }, rotate: { duration: 8, repeat: Infinity, ease: 'linear' } }}
      />
      <IconBadge chapter={chapter}/>
      <SceneHeader chapter={chapter}/>
      <motion.div className="absolute left-1/2 -translate-x-1/2 z-20 w-[min(520px,calc(100vw-48px))]"
        style={{ bottom: '14%' }}
        initial={{ y: 35, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.9 }}
      >
        <div className="rounded-2xl border bg-black/70 backdrop-blur-xl p-4" style={{ borderColor: chapter.color + '55', boxShadow: `0 0 40px ${chapter.glow}44` }}>
          <div className="font-mono text-xs text-fuchsia-300/70 mb-3 flex items-center gap-2">
            <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.9, repeat: Infinity }}>▮</motion.span>
            <span>&gt;&gt; INITIALIZING WARP DRIVE... DESTINATION: 1940s</span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center mb-3">
            {[{emoji:'🚀',label:'WARP SPEED',val:'MAX'},{emoji:'⏰',label:'DESTINATION',val:'1940s'},{emoji:'🌌',label:'TIME JUMP',val:'85 YRS'}].map((item, i) => (
              <motion.div key={i} className="rounded-xl bg-purple-900/30 border border-purple-500/25 p-2"
                animate={{ borderColor: [`${chapter.color}33`, `${chapter.color}88`, `${chapter.color}33`] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
              >
                <div className="text-2xl mb-1">{item.emoji}</div>
                <div className="text-purple-300/60 text-[9px] tracking-widest">{item.label}</div>
                <div className="text-white font-bold text-sm" style={{ fontFamily: 'var(--font-display)' }}>{item.val}</div>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-fuchsia-200/60 text-xs">🌟 Explore the amazing history of computers and programming!</p>
        </div>
      </motion.div>
      <div className="absolute left-1/2 -translate-x-1/2 bottom-14 z-40">
        <NextButton label="🚀 START JOURNEY" color={chapter.color} onClick={onNext} bottomRight={false}/>
      </div>
      <ProgressDots activeIdx={activeIdx}/>
    </SceneShell>
  );
}


/* FIRST COMPUTER */
function FirstComputer({ chapter, onNext, activeIdx }: { chapter: Chapter; onNext: () => void; activeIdx: number }) {
  const facts = [
    { icon: '📅', label: 'Year: 1940s — during World War II', sub: 'Scientists needed fast calculations for missiles' },
    { icon: '🏢', label: 'ENIAC — one of the first electronic computers', sub: 'Electronic Numerical Integrator And Computer' },
    { icon: '🏋️', label: 'Weighed 27 tons — filled a whole room!', sub: 'Used 167 square meters of floor space' },
    { icon: '💡', label: '17,468 vacuum tubes inside!', sub: 'Instead of tiny chips we have today' },
    { icon: '❌', label: 'No screen, no keyboard, no mouse!', sub: 'Controlled by flipping thousands of switches' },
  ];
  return (
    <SceneShell chapter={chapter}>
      <motion.div className="absolute inset-0 z-0" initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 10, ease: 'easeOut' }}>
        <img src="/first-computer.jpg" alt="" className="w-full h-full object-cover" style={{ filter: 'sepia(0.3) brightness(0.45)' }}/>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,12,4,0.3),rgba(2,2,8,0.88)_78%)]"/>
      </motion.div>
      <StarLayer tint="rgba(245,200,120,0.4)" count={45}/>
      <IconBadge chapter={chapter}/>
      <SceneHeader chapter={chapter}/>
      <div className="absolute inset-0 z-20 flex items-center justify-center gap-4 px-5 pt-20 pb-20">
        <div className="flex flex-col gap-2 w-[min(400px,48vw)]">
          {facts.map((f, i) => (
            <motion.div key={i}
              className="flex items-start gap-3 p-3 rounded-xl bg-black/50 backdrop-blur-md border border-amber-400/20 cursor-default"
              initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.25 + i * 0.14 }}
              whileHover={{ x: 5, borderColor: 'rgba(251,191,36,0.5)' }}
            >
              <span className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ backgroundColor: chapter.color + '22', border: `1px solid ${chapter.color}44` }}>{f.icon}</span>
              <div>
                <div className="text-amber-50 text-sm font-semibold">{f.label}</div>
                <div className="text-amber-300/50 text-xs mt-0.5">{f.sub}</div>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="flex flex-col gap-3 w-[min(260px,30vw)]">
          <motion.div className="rounded-2xl bg-black/55 backdrop-blur-xl border border-amber-400/30 p-4 text-center"
            style={{ boxShadow: `0 0 40px ${chapter.glow}33` }}
            initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}
          >
            <div className="text-5xl mb-2">🏭</div>
            <div className="text-amber-300 font-bold text-xl mb-2" style={{ fontFamily: 'var(--font-display)' }}>ENIAC</div>
            <div className="text-amber-100/70 text-xs leading-relaxed">Could do <span className="text-amber-300 font-bold">5,000 additions per second</span> — incredible for 1945!</div>
          </motion.div>
          <motion.div className="rounded-xl bg-amber-900/25 border border-amber-400/30 p-3"
            initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.6 }}
          >
            <div className="text-amber-300/70 text-[10px] tracking-widest mb-1">⚡ FUN FACT</div>
            <div className="text-amber-100 text-xs leading-relaxed">Programming meant physically rewiring cables! No software existed. Just wires!</div>
          </motion.div>
          <motion.div className="rounded-xl bg-red-900/25 border border-red-400/35 p-3 text-center"
            animate={{ borderColor: ['rgba(248,113,113,0.3)', 'rgba(248,113,113,0.7)', 'rgba(248,113,113,0.3)'] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="text-red-300 font-bold text-sm">⚠️ Everything was manual!</span>
          </motion.div>
        </div>
      </div>
      <NextButton color={chapter.color} onClick={onNext}/>
      <ProgressDots activeIdx={activeIdx}/>
    </SceneShell>
  );
}


/* BINARY */
function Binary({ chapter, onNext, activeIdx }: { chapter: Chapter; onNext: () => void; activeIdx: number }) {
  const { blip } = useSfx();
  const [on, setOn] = useState(false);
  const [toggled, setToggled] = useState(false);
  const toggle = () => { setOn(v => !v); setToggled(true); blip(on ? 220 : 660, 0.14, 'square', 0.08); };
  return (
    <SceneShell chapter={chapter}>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.18),rgba(1,10,6,0.99)_62%)]"/>
      <div className="absolute inset-0 z-[1] overflow-hidden pointer-events-none opacity-20">
        {Array.from({ length: 22 }).map((_, i) => (
          <motion.div key={i} className="absolute font-mono text-green-400 text-xs leading-5" style={{ left: `${(i / 22) * 100 + 2}%`, top: '-20%' }}
            animate={{ y: ['0vh', '120vh'] }} transition={{ duration: 6 + (i % 5) * 1.4, repeat: Infinity, delay: (i % 7) * 0.6, ease: 'linear' }}
          >{Array.from({ length: 22 }).map((_, j) => <div key={j}>{(i + j) % 2}</div>)}</motion.div>
        ))}
      </div>
      <IconBadge chapter={chapter}/>
      <SceneHeader chapter={chapter}/>
      <div className="absolute inset-0 z-20 flex items-center justify-center gap-5 px-6 pt-20 pb-20">
        <motion.div className="flex flex-col items-center gap-3" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
          <motion.div className="w-28 h-36 md:w-36 md:h-44 rounded-2xl border-2 flex flex-col items-center justify-center gap-1"
            style={{ borderColor: on ? '#22c55e33' : '#22c55e', boxShadow: on ? 'none' : `0 0 50px ${chapter.glow}`, backgroundColor: 'rgba(0,0,0,0.75)' }}
            animate={{ scale: on ? 0.9 : 1 }}
          >
            <span className="text-7xl md:text-8xl font-black font-mono" style={{ color: on ? '#22c55e22' : '#22c55e', textShadow: on ? 'none' : `0 0 30px ${chapter.glow}` }}>0</span>
            <span className="text-green-500/50 text-xs tracking-widest">= OFF 🔴</span>
          </motion.div>
        </motion.div>
        <div className="flex flex-col gap-3 max-w-[270px]">
          <InfoCard color={chapter.color} glow={chapter.glow} delay={0.5}>
            <div className="text-green-200 text-center text-sm font-bold mb-3">🖥️ Computers only understand 2 things!</div>
            <div className="flex justify-center gap-8 font-mono text-3xl font-black mb-3">
              <motion.span className="text-green-300" animate={{ textShadow: ['0 0 8px rgba(34,197,94,0.4)', '0 0 25px rgba(34,197,94,1)', '0 0 8px rgba(34,197,94,0.4)'] }} transition={{ duration: 1.5, repeat: Infinity }}>0</motion.span>
              <motion.span className="text-green-300" animate={{ textShadow: ['0 0 8px rgba(34,197,94,0.4)', '0 0 25px rgba(34,197,94,1)', '0 0 8px rgba(34,197,94,0.4)'] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.75 }}>1</motion.span>
            </div>
            <div className="space-y-1.5 text-xs text-green-200/70">
              <div>🎵 Your song? = millions of 0s & 1s!</div>
              <div>🎮 Your game? = billions of 0s & 1s!</div>
              <div>📸 Your photo? = trillions of 0s & 1s!</div>
              <div>📺 This very screen? = 0s & 1s right now!</div>
            </div>
          </InfoCard>
          <div className="rounded-xl bg-black/50 border border-green-400/30 p-3 text-center">
            <div className="text-green-300/70 text-[10px] tracking-[0.2em] mb-2">👇 TRY IT! FLIP THE SWITCH</div>
            <button type="button" onClick={toggle} className="flex items-center gap-3 mx-auto px-3 py-1.5 rounded-full border border-green-400/40 bg-black/60 cursor-pointer hover:border-green-400 transition-colors">
              <span className={`text-xs font-bold ${!on ? 'text-white' : 'text-white/40'}`}>0 OFF</span>
              <div className="w-14 h-7 rounded-full bg-black/80 border border-green-400/30 flex items-center px-1">
                <motion.div className="w-5 h-5 rounded-full bg-green-400 shadow-[0_0_12px_rgba(34,197,94,0.9)]" animate={{ x: on ? 26 : 0 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }}/>
              </div>
              <span className={`text-xs font-bold ${on ? 'text-white' : 'text-white/40'}`}>1 ON</span>
            </button>
            {toggled && (
              <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-green-300 text-xs mt-2 font-mono">
                {on ? '&gt;&gt; Signal = 1 ✅ POWER ON!' : '&gt;&gt; Signal = 0 🔴 POWER OFF!'}
              </motion.div>
            )}
          </div>
        </div>
        <motion.div className="flex flex-col items-center gap-3" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
          <motion.div className="w-28 h-36 md:w-36 md:h-44 rounded-2xl border-2 flex flex-col items-center justify-center gap-1"
            style={{ borderColor: on ? '#22c55e' : '#22c55e33', boxShadow: on ? `0 0 50px ${chapter.glow}` : 'none', backgroundColor: 'rgba(0,0,0,0.75)' }}
            animate={{ scale: on ? 1 : 0.9 }}
          >
            <span className="text-7xl md:text-8xl font-black font-mono" style={{ color: on ? '#22c55e' : '#22c55e22', textShadow: on ? `0 0 30px ${chapter.glow}` : 'none' }}>1</span>
            <span className="text-green-500/50 text-xs tracking-widest">= ON 🟢</span>
          </motion.div>
        </motion.div>
      </div>
      <NextButton color={chapter.color} onClick={onNext}/>
      <ProgressDots activeIdx={activeIdx}/>
    </SceneShell>
  );
}


/* ASSEMBLY */
function Assembly({ chapter, onNext, activeIdx }: { chapter: Chapter; onNext: () => void; activeIdx: number }) {
  const { blip } = useSfx();
  const [show, setShow] = useState(false);
  return (
    <SceneShell chapter={chapter}>
      <div className="absolute inset-0 z-0 bg-[linear-gradient(180deg,#020a0f,#011018)]"/>
      <div className="absolute inset-0 z-[1] pointer-events-none opacity-15" style={{ background: 'repeating-linear-gradient(0deg, rgba(34,211,238,0.15) 0px, transparent 2px, transparent 80px)' }}/>
      <StarLayer tint="rgba(34,211,238,0.4)" count={40}/>
      <IconBadge chapter={chapter}/>
      <SceneHeader chapter={chapter}/>
      <div className="absolute inset-0 z-20 flex items-center justify-center gap-5 px-5 pt-20 pb-20">
        <div className="flex flex-col gap-3 w-[min(330px,38vw)]">
          <InfoCard color={chapter.color} glow={chapter.glow} delay={0.2}>
            <div className="text-cyan-300 text-sm font-bold mb-3">📖 WHY WAS ASSEMBLY NEEDED?</div>
            {[
              { icon: '😭', label: 'Pure binary = torture!', sub: 'Writing 10110010 00010001... for hours.' },
              { icon: '💡', label: 'Assembly = short human words!', sub: 'MOV, ADD, SUB — much easier!' },
              { icon: '⚡', label: 'Still lightning fast!', sub: 'Talks directly to CPU hardware' },
              { icon: '🎮', label: 'Used in games & chips today!', sub: 'PlayStation, Nintendo, microchips...' },
            ].map((b, i) => (
              <motion.div key={i} className="flex items-start gap-2 mb-2"
                initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.14 }}
              >
                <span className="text-lg flex-shrink-0">{b.icon}</span>
                <div><div className="text-cyan-50 text-sm font-semibold">{b.label}</div><div className="text-cyan-300/50 text-xs">{b.sub}</div></div>
              </motion.div>
            ))}
          </InfoCard>
        </div>
        <div className="flex flex-col gap-3 w-[min(330px,38vw)]">
          <motion.div className="rounded-2xl border bg-[#010c12]/90 backdrop-blur-md overflow-hidden"
            style={{ borderColor: chapter.color + '77', boxShadow: `0 0 40px ${chapter.glow}44` }}
            initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}
          >
            <div className="flex items-center gap-2 px-4 py-2 bg-cyan-900/20 border-b border-cyan-400/20">
              <span className="w-3 h-3 rounded-full bg-red-500/80"/><span className="w-3 h-3 rounded-full bg-yellow-500/80"/><span className="w-3 h-3 rounded-full bg-green-500/80"/>
              <span className="ml-2 text-cyan-300/60 font-mono text-xs">program.asm</span>
            </div>
            <div className="p-4 font-mono text-xs">
              <div className="text-cyan-400/60 mb-2">; ASSEMBLY CODE:</div>
              <pre className="text-green-300 leading-6 mb-3">{'MOV A, B       ; copy B to A\nADD A, 1       ; add 1 to A\nSUB B, A       ; subtract\nJMP LOOP       ; repeat!'}</pre>
              <div className="border-t border-cyan-400/20 pt-3">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-cyan-400/60 text-[10px]">SAME IN BINARY (scary! 😱):</div>
                  <motion.button type="button"
                    onClick={() => { setShow(v => !v); blip(520, 0.1, 'square', 0.07); }}
                    className="text-[10px] px-2 py-1 rounded-lg font-bold cursor-pointer"
                    style={{ background: chapter.color + '33', border: `1px solid ${chapter.color}55`, color: chapter.color }}
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  >{show ? '🔼 HIDE' : '👁️ SHOW'}</motion.button>
                </div>
                <AnimatePresence>
                  {show ? (
                    <motion.pre className="text-green-300/60 text-xs leading-5"
                      initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} exit={{ opacity: 0 }}
                    >{'10110010 00110010\n00000001 00000001\n00101000 10101010\n11101011 11111110'}</motion.pre>
                  ) : (
                    <motion.div className="text-cyan-300/30 text-xs text-center py-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>click SHOW to see the chaos... 🌪️</motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
          <motion.div className="rounded-xl bg-cyan-900/20 border border-cyan-400/25 p-3 text-xs text-cyan-100/70 text-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
          >💡 Assembly is still used in rockets, game consoles & microchips!</motion.div>
        </div>
      </div>
      <NextButton color={chapter.color} onClick={onNext}/>
      <ProgressDots activeIdx={activeIdx}/>
    </SceneShell>
  );
}


/* FORTRAN */
function Fortran({ chapter, onNext, activeIdx }: { chapter: Chapter; onNext: () => void; activeIdx: number }) {
  const langs = [
    { name: 'FORTRAN', year: '1957', icon: '🔬', desc: 'Science & Math',     color: '#d946ef' },
    { name: 'COBOL',   year: '1959', icon: '💼', desc: 'Banks & Business',   color: '#ec4899' },
    { name: 'BASIC',   year: '1964', icon: '👶', desc: 'Easy for beginners', color: '#8b5cf6' },
    { name: 'C',       year: '1972', icon: '⚙️',  desc: 'Operating systems', color: '#a855f7' },
  ];
  return (
    <SceneShell chapter={chapter}>
      <motion.div className="absolute inset-0 z-0" initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: 10, ease: 'easeOut' }}>
        <img src="/punch-cards.jpg" alt="" className="w-full h-full object-cover" style={{ filter: 'sepia(0.35) brightness(0.43)' }}/>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(60,20,70,0.4),rgba(5,2,15,0.93)_78%)]"/>
      </motion.div>
      <StarLayer tint="rgba(217,70,239,0.5)" count={55}/>
      <IconBadge chapter={chapter}/>
      <SceneHeader chapter={chapter}/>
      <div className="absolute inset-0 z-20 flex items-center justify-center gap-5 px-5 pt-20 pb-20">
        <div className="flex flex-col gap-3 w-[min(300px,36vw)]">
          <InfoCard color={chapter.color} glow={chapter.glow} delay={0.2}>
            <div className="text-fuchsia-300 text-sm font-bold mb-3">🎉 THE BIG BREAKTHROUGH!</div>
            {[
              { icon: '😤', label: 'Assembly was still hard!', sub: 'You needed to know every CPU detail' },
              { icon: '✨', label: 'High-level languages invented!', sub: 'Write code like English sentences' },
              { icon: '👤', label: 'Code reads like human language', sub: 'IF, THEN, WHILE, FOR...' },
              { icon: '🚀', label: 'The coding revolution begins!', sub: 'Millions more people can now code!' },
            ].map((b, i) => (
              <motion.div key={i} className="flex items-start gap-2 mb-2"
                initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.14 }}
              >
                <span className="text-lg">{b.icon}</span>
                <div><div className="text-fuchsia-50 text-sm font-medium">{b.label}</div><div className="text-fuchsia-300/50 text-xs">{b.sub}</div></div>
              </motion.div>
            ))}
          </InfoCard>
          <motion.div className="rounded-xl bg-black/55 border border-fuchsia-400/30 p-3"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
          >
            <div className="text-fuchsia-400/60 text-[10px] tracking-widest mb-1.5">FORTRAN (1957):</div>
            <pre className="font-mono text-xs text-fuchsia-200 leading-5">{'C PRINT HELLO WORLD\n  PRINT *, \'HELLO!\'\n  END'}</pre>
            <div className="text-fuchsia-300/50 text-xs mt-2">No more writing 10110010... 🎊</div>
          </motion.div>
        </div>
        <div className="flex flex-col gap-2.5 w-[min(280px,32vw)]">
          <motion.div className="text-fuchsia-300/60 text-[10px] tracking-[0.2em] text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            📅 LANGUAGE TIMELINE
          </motion.div>
          {langs.map((lang, i) => (
            <motion.div key={i}
              className="flex items-center gap-3 p-3 rounded-xl bg-black/50 border cursor-default"
              style={{ borderColor: lang.color + '44' }}
              initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.45 + i * 0.13 }}
              whileHover={{ scale: 1.03, x: -4, borderColor: lang.color + '99', boxShadow: `0 0 20px ${lang.color}33` }}
            >
              <span className="text-2xl">{lang.icon}</span>
              <div className="flex-1">
                <div className="font-bold text-sm" style={{ color: lang.color, fontFamily: 'var(--font-display)' }}>{lang.name}</div>
                <div className="text-white/50 text-xs">{lang.desc}</div>
              </div>
              <div className="text-white/30 text-xs font-mono">{lang.year}</div>
            </motion.div>
          ))}
          <motion.div className="text-fuchsia-200/50 text-xs text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
            ...and hundreds more languages after! 🌊
          </motion.div>
        </div>
      </div>
      <NextButton color={chapter.color} onClick={onNext}/>
      <ProgressDots activeIdx={activeIdx}/>
    </SceneShell>
  );
}


/* PYTHON */
function Python({ chapter, onNext, activeIdx }: { chapter: Chapter; onNext: () => void; activeIdx: number }) {
  const uses = [
    { icon: '🤖', label: 'AI & Machine Learning', color: '#60a5fa' },
    { icon: '🌐', label: 'Web Development',        color: '#34d399' },
    { icon: '🎮', label: 'Game Development',       color: '#f472b6' },
    { icon: '📊', label: 'Data Science',           color: '#fb923c' },
    { icon: '🔬', label: 'Science & Research',     color: '#a78bfa' },
    { icon: '🤖', label: 'Robots & Hardware',      color: '#4ade80' },
  ];
  return (
    <SceneShell chapter={chapter}>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_40%,rgba(59,130,246,0.25),rgba(3,7,22,0.99)_65%)]"/>
      <StarLayer tint="rgba(147,197,253,0.65)" count={90}/>
      <div className="absolute inset-0 z-[1] pointer-events-none opacity-15"
        style={{ background: 'repeating-linear-gradient(0deg, rgba(59,130,246,0.1) 0px, transparent 1px, transparent 80px), repeating-linear-gradient(90deg, rgba(59,130,246,0.1) 0px, transparent 1px, transparent 80px)' }}
      />
      <IconBadge chapter={chapter}/>
      <SceneHeader chapter={chapter}/>
      <motion.div className="absolute top-20 right-10 z-20 text-7xl"
        animate={{ rotate: [-6, 6, -6], y: [0, -12, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >🐍</motion.div>
      <div className="absolute inset-0 z-20 flex items-center justify-center gap-5 px-5 pt-20 pb-20">
        <div className="flex flex-col gap-3 w-[min(310px,37vw)]">
          <InfoCard color={chapter.color} glow={chapter.glow} delay={0.2}>
            <div className="text-blue-300 font-bold text-sm mb-3">🐍 WHY PYTHON IS AMAZING</div>
            {[
              { icon: '😊', label: 'Super easy to read & learn!', sub: 'Looks almost like English sentences' },
              { icon: '⚡', label: 'Extremely powerful!', sub: 'Used by Google, NASA, Netflix, Instagram!' },
              { icon: '🔥', label: '#1 most popular language', sub: 'Millions of developers worldwide' },
              { icon: '🆕', label: '100% free & open source!', sub: 'Anyone can use it free, forever!' },
            ].map((b, i) => (
              <motion.div key={i} className="flex items-start gap-2 mb-2.5"
                initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.14 }}
              >
                <span className="text-lg">{b.icon}</span>
                <div><div className="text-blue-50 text-sm font-semibold">{b.label}</div><div className="text-blue-300/50 text-xs">{b.sub}</div></div>
              </motion.div>
            ))}
          </InfoCard>
          <InfoCard color={chapter.color} glow={chapter.glow} delay={0.6}>
            <div className="text-blue-300/70 text-[10px] tracking-widest mb-2">PYTHON IS USED IN:</div>
            <div className="grid grid-cols-3 gap-1.5">
              {uses.map((u, i) => (
                <motion.div key={i} className="rounded-lg p-1.5 text-center cursor-default"
                  style={{ backgroundColor: u.color + '18', border: `1px solid ${u.color}33` }}
                  initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.75 + i * 0.1, type: 'spring' }}
                  whileHover={{ scale: 1.1, backgroundColor: u.color + '30' }}
                >
                  <div className="text-xl">{u.icon}</div>
                  <div className="text-[9px] leading-tight mt-0.5" style={{ color: u.color }}>{u.label}</div>
                </motion.div>
              ))}
            </div>
          </InfoCard>
        </div>
        <motion.div className="w-[min(340px,40vw)]"
          initial={{ x: 30, opacity: 0, scale: 0.95 }} animate={{ x: 0, opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 140 }}
        >
          <div className="rounded-2xl border bg-[#050a18]/90 backdrop-blur-md overflow-hidden"
            style={{ borderColor: chapter.color + '77', boxShadow: `0 0 50px ${chapter.glow}44` }}
          >
            <div className="flex items-center gap-2 px-4 py-2.5 bg-black/60 border-b border-blue-400/20">
              <span className="w-3 h-3 rounded-full bg-red-500/80"/><span className="w-3 h-3 rounded-full bg-yellow-500/80"/><span className="w-3 h-3 rounded-full bg-green-500/80"/>
              <span className="ml-2 text-blue-300/60 font-mono text-xs">hello_world.py</span>
            </div>
            <div className="p-4 font-mono text-sm leading-6">
              <div className="text-blue-400/50 text-xs mb-1"># My very first Python code! 🚀</div>
              <div><span className="text-blue-500/40 mr-3 text-xs">1</span><span className="text-cyan-300">print</span><span className="text-white">(</span><span className="text-yellow-300">"Hello, World!"</span><span className="text-white">)</span></div>
              <div><span className="text-blue-500/40 mr-3 text-xs">2</span><span className="text-cyan-300">print</span><span className="text-white">(</span><span className="text-yellow-300">"I am a coder! 🎉"</span><span className="text-white">)</span></div>
              <div><span className="text-blue-500/40 mr-3 text-xs">3</span></div>
              <div><span className="text-blue-500/40 mr-3 text-xs">4</span><span className="text-purple-300">name</span><span className="text-white"> = </span><span className="text-yellow-300">"Space Cadet"</span></div>
              <div><span className="text-blue-500/40 mr-3 text-xs">5</span><span className="text-cyan-300">print</span><span className="text-white">(</span><span className="text-yellow-300">"Welcome, "</span><span className="text-white">, </span><span className="text-purple-300">name</span><span className="text-white">)</span></div>
            </div>
            <div className="px-4 pb-4 border-t border-blue-400/15 pt-3">
              <div className="text-blue-300/50 tracking-widest text-[10px] mb-1.5">▶️ OUTPUT:</div>
              <div className="font-mono text-xs text-green-300 space-y-0.5">
                <div>Hello, World!</div>
                <div>I am a coder! 🎉</div>
                <div>Welcome,  Space Cadet</div>
              </div>
            </div>
          </div>
          <motion.div className="mt-3 rounded-xl bg-blue-900/25 border border-blue-400/25 p-3 text-center text-xs text-blue-100/70"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}
          >
            🎯 Python was created in 1991 by Guido van Rossum. Named after comedy show "Monty Python"! 😄
          </motion.div>
        </motion.div>
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 bottom-14 z-40">
        <NextButton label="🚀 LET'S START CODING!" color={chapter.color} onClick={onNext} bottomRight={false}/>
      </div>
      <ProgressDots activeIdx={activeIdx}/>
    </SceneShell>
  );
}

/* MAIN */
export default function HistoryMode({ onComplete }: { onComplete: () => void }) {
  const [screen, setScreen] = useState<ScreenKey>('travel');
  const activeIdx = CHAPTERS.findIndex((c) => c.key === screen);
  const chapter = CHAPTERS[activeIdx];
  const onNext = () => {
    const next = activeIdx + 1 < CHAPTERS.length ? CHAPTERS[activeIdx + 1].key : null;
    if (next) setScreen(next as ScreenKey); else onComplete();
  };
  const renderScene = () => {
    switch (screen) {
      case 'travel':   return <TimeTravel    key="travel"   chapter={chapter} onNext={onNext} activeIdx={activeIdx}/>;
      case 'first':    return <FirstComputer key="first"    chapter={chapter} onNext={onNext} activeIdx={activeIdx}/>;
      case 'binary':   return <Binary        key="binary"   chapter={chapter} onNext={onNext} activeIdx={activeIdx}/>;
      case 'assembly': return <Assembly      key="assembly" chapter={chapter} onNext={onNext} activeIdx={activeIdx}/>;
      case 'fortran':  return <Fortran       key="fortran"  chapter={chapter} onNext={onNext} activeIdx={activeIdx}/>;
      case 'python':   return <Python        key="python"   chapter={chapter} onNext={onNext} activeIdx={activeIdx}/>;
    }
  };
  return <AnimatePresence mode="wait">{renderScene()}</AnimatePresence>;
}
