import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/* ══════════════════════════════════════════════════════════
   LEVEL 1 – PYTHON BASICS (9 STEPS)
   Every step: user clicks RUN to execute → output shows → NEXT unlocks
   RAM persists across steps.
   ══════════════════════════════════════════════════════════ */

type StepKey =
  | 'awake'
  | 'print'
  | 'var'
  | 'update'
  | 'read'
  | 'types'
  | 'strings'
  | 'numbers'
  | 'math'
  | 'bool'
  | 'comments'
  | 'done';

type VarInfo = { slot: number; value: string; type: string; addr: string; color: string };
type RamState = Record<string, VarInfo>;

/* ── color per type ── */
const TYPE_COLORS: Record<string, string> = {
  String:  '#facc15', // yellow
  Integer: '#60a5fa', // blue
  Float:   '#38bdf8', // cyan
  Boolean: '#4ade80', // green
};

/* ── Step definitions ── */
type Step = {
  key: StepKey;
  num: string;
  title: string;
  subtitle: string;
  lines: { raw: string; css: React.ReactNode }[]; // static lines, colorized
  prefill?: boolean; // does typing animate or is it instant (static)?
  runAction: 'console' | 'alloc' | 'update' | 'read' | 'multi-alloc';
  onRun?: (ram: RamState) => { newRam?: RamState; output: string[] };
};

/* helper: colorize a token in code */
const K = (children: React.ReactNode, cls = 'text-cyan-300') => <span className={cls}>{children}</span>;
const S = (children: React.ReactNode) => <span className="text-yellow-300">&quot;{children}&quot;</span>;
const N = (children: React.ReactNode) => <span className="text-blue-300">{children}</span>;
const P = (children: React.ReactNode) => <span className="text-pink-300">{children}</span>;
const W = (children: React.ReactNode) => <span className="text-white/90">{children}</span>;
const C = (children: React.ReactNode) => <span className="text-gray-500 italic">{children}</span>;

/* ═══════════ Sound ═══════════ */
function useSfx() {
  const ctxRef = useRef<AudioContext | null>(null);
  const get = () => {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    if (!ctxRef.current) ctxRef.current = new AC();
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
    return ctxRef.current;
  };
  /** Crisp sci-fi button click */
  const click = () => {
    const c = get(); if (!c) return;
    [880, 1320].forEach((freq, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(freq, c.currentTime + i * 0.04);
      o.frequency.exponentialRampToValueAtTime(freq * 0.5, c.currentTime + i * 0.04 + 0.08);
      g.gain.setValueAtTime(0, c.currentTime + i * 0.04);
      g.gain.linearRampToValueAtTime(0.05, c.currentTime + i * 0.04 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + i * 0.04 + 0.12);
      o.connect(g); g.connect(c.destination); o.start(c.currentTime + i * 0.04); o.stop(c.currentTime + i * 0.04 + 0.14);
    });
  };
  /** Soft keystroke tick */
  const type = () => {
    const c = get(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1400 + Math.random() * 300, c.currentTime);
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(0.018, c.currentTime + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.06);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.07);
  };
  /** 5-note success arpeggio with shimmer */
  const success = () => {
    const c = get(); if (!c) return;
    // Delay reverb
    const delay = c.createDelay(); delay.delayTime.value = 0.15;
    const delayGain = c.createGain(); delayGain.gain.value = 0.25;
    delay.connect(delayGain); delayGain.connect(c.destination);
    [523, 659, 784, 988, 1318].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = i < 3 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f, c.currentTime + i * 0.09);
      g.gain.setValueAtTime(0, c.currentTime + i * 0.09);
      g.gain.linearRampToValueAtTime(0.08, c.currentTime + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + i * 0.09 + 0.5);
      o.connect(g);
      g.connect(c.destination);
      g.connect(delay);
      o.start(c.currentTime + i * 0.09); o.stop(c.currentTime + i * 0.09 + 0.55);
    });
  };
  /** RAM access pulse — descending blip */
  const pulse = () => {
    const c = get(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(340, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(110, c.currentTime + 0.35);
    g.gain.setValueAtTime(0, c.currentTime);
    g.gain.linearRampToValueAtTime(0.1, c.currentTime + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.5);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.55);
  };
  /** Triumphant XP chord */
  const xp = () => {
    const c = get(); if (!c) return;
    [[523, 0], [659, 0.05], [784, 0.1], [1046, 0.15], [1318, 0.2]].forEach(([f, d]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, c.currentTime + d);
      g.gain.setValueAtTime(0, c.currentTime + d);
      g.gain.linearRampToValueAtTime(0.09, c.currentTime + d + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + d + 1.0);
      o.connect(g); g.connect(c.destination); o.start(c.currentTime + d); o.stop(c.currentTime + d + 1.1);
    });
  };
  return { click, type, success, pulse, xp };
}

/* ═══════════ Stars ═══════════ */
function Stars() {
  const s = useMemo(() => Array.from({ length: 55 }, (_, id) => {
    const seed = (id * 16807) % 2147483647;
    const r = (o: number) => ((seed + o * 48271) % 2147483647) / 2147483647;
    return { id, x: r(3) * 100, y: r(8) * 100, sz: 0.8 + r(13) * 1.8, op: 0.3 + r(21) * 0.6, delay: r(55) * 5 };
  }), []);
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      {s.map((x) => (
        <motion.span key={x.id} className="absolute rounded-full bg-white"
          style={{ left: `${x.x}%`, top: `${x.y}%`, width: x.sz, height: x.sz, opacity: x.op, boxShadow: '0 0 6px rgba(147,197,253,0.6)' }}
          animate={{ opacity: [x.op * 0.3, x.op, x.op * 0.4] }}
          transition={{ duration: 3.4, delay: x.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* ═══════════ Shell ═══════════ */
function Shell({ children, mood = 'rgba(59,130,246,0.2)' }: { children: React.ReactNode; mood?: string }) {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#030814] text-white select-none">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_40%,rgba(59,130,246,0.18),rgba(2,4,14,0.98)_65%)]" />
      <Stars />
      <div className="absolute inset-0 z-[1] pointer-events-none" style={{ boxShadow: `inset 0 0 100px ${mood}` }} />
      {children}
    </div>
  );
}

/* ═══════════ Code Window ═══════════ */
function CodeWindow({ title, typing, children, flash }: { title: string; typing: boolean; children: React.ReactNode; flash?: boolean }) {
  return (
    <motion.div
      className={`rounded-2xl border border-cyan-400/40 bg-[#040a18]/90 backdrop-blur-md overflow-hidden min-w-[380px] transition-shadow ${flash ? 'shadow-[0_0_60px_rgba(34,211,238,0.6)]' : 'shadow-[0_0_30px_rgba(34,211,238,0.2)]'}`}
      initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}
    >
      <div className="flex items-center gap-2 px-4 py-2 bg-black/50 border-b border-cyan-400/20">
        <span className="w-3 h-3 rounded-full bg-red-500/80" />
        <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
        <span className="w-3 h-3 rounded-full bg-green-500/80" />
        <span className="ml-3 font-mono text-[10px] tracking-widest text-cyan-300/70">{title}</span>
        {typing && <span className="ml-auto font-mono text-[10px] tracking-widest text-yellow-300 animate-pulse">● TYPING...</span>}
      </div>
      <div className="p-5 font-mono text-sm md:text-base leading-7 min-h-[100px]">{children}</div>
    </motion.div>
  );
}

/* ═══════════ Console ═══════════ */
function Console({ lines }: { lines: React.ReactNode[] }) {
  return (
    <motion.div
      className="rounded-2xl border border-green-400/40 bg-black/70 backdrop-blur-md shadow-[0_0_30px_rgba(34,197,94,0.2)] p-5 font-mono text-sm text-green-300 min-w-[380px]"
      initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 0.1 }}
    >
      <div className="text-green-500/60 text-[10px] tracking-widest mb-2">CONSOLE</div>
      <div className="min-h-[70px] space-y-1">
        {lines.length === 0 ? <div className="text-green-500/40 italic">press RUN to execute...</div> : lines}
      </div>
    </motion.div>
  );
}

/* ═══════════ RAM module ═══════════ */
function RamModule({ ram, highlightSlots, travelingKey }: { ram: RamState; highlightSlots: number[]; travelingKey: string | null }) {
  const slots = Array.from({ length: 12 });
  return (
    <motion.div
      className="rounded-2xl border-2 border-cyan-400/40 bg-[#040a18]/90 backdrop-blur-md p-5 shadow-[0_0_40px_rgba(34,211,238,0.2)] min-w-[560px]"
      initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 18, delay: 0.15 }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-cyan-300/70">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="4" width="20" height="16" rx="2" stroke="currentColor" strokeWidth="1.8" />
            <path d="M8 10h8M8 14h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          MEMORY · RAM MODULE
        </div>
        <div className="font-mono text-[10px] tracking-widest text-cyan-300/50">8 SLOTS</div>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {slots.map((_, i) => {
          const entry = Object.entries(ram).find(([, v]) => v.slot === i);
          const isHi = highlightSlots.includes(i);
          const isTraveling = entry && travelingKey === entry[0];
          const color = entry ? entry[1].color : undefined;
          return (
            <motion.div
              key={i}
              data-slot={i}
              data-varname={entry?.[0] ?? ''}
              className={`relative rounded-lg border h-24 flex flex-col items-center justify-center gap-1 p-2 ${
                isHi ? 'border-yellow-300 bg-yellow-300/10' : entry ? 'border-cyan-400/60 bg-cyan-400/5' : 'border-cyan-400/20 bg-black/40'
              }`}
              animate={isHi ? { boxShadow: ['0 0 10px rgba(250,204,21,0.4)', '0 0 30px rgba(250,204,21,0.9)', '0 0 10px rgba(250,204,21,0.4)'] } : entry ? { boxShadow: `0 0 12px ${color}44` } : { boxShadow: 'none' }}
              transition={{ duration: isHi ? 0.8 : 0.3, repeat: isHi ? Infinity : 0 }}
            >
              <div className="font-mono text-[9px] text-cyan-400/70">0x{((10 + i).toString(16)).padStart(3, '0')}</div>
              {entry ? (
                <motion.div
                  className={`w-full rounded border px-1.5 py-1 text-center ${isTraveling ? 'border-yellow-300' : 'border-cyan-400/40'}`}
                  style={{ backgroundColor: `${color}14`, borderColor: isTraveling ? '#fde047' : color + '66' }}
                  animate={isTraveling ? { x: [-2, 2, -2], filter: ['brightness(1)', 'brightness(1.6)', 'brightness(1)'] } : {}}
                  transition={{ duration: 0.3, repeat: isTraveling ? Infinity : 0 }}
                >
                  <div className="font-mono text-[10px] font-bold" style={{ color }}>{entry[0]}</div>
                  <div className="font-mono text-[11px] text-cyan-200 leading-tight truncate w-full" title={entry[1].value}>{entry[1].value}</div>
                  <div className="font-mono text-[9px] opacity-70" style={{ color }}>{entry[1].type}</div>
                </motion.div>
              ) : (
                <div className="font-mono text-[10px] text-cyan-400/20">[ empty ]</div>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ═══════════ RUN / NEXT buttons ═══════════ */
function RunBtn({ disabled, onClick, pulse = false }: { disabled?: boolean; onClick: () => void; pulse?: boolean }) {
  return (
    <motion.button
      type="button" onClick={onClick} disabled={disabled}
      className={`z-40 inline-flex items-center gap-2 px-7 py-3 rounded-xl font-bold tracking-widest text-white bg-gradient-to-r from-emerald-500 to-green-500 cursor-pointer hover:scale-105 active:scale-95 shadow-[0_0_25px_rgba(34,197,94,0.5)] ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem' }}
      initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: disabled ? 0.85 : 1, opacity: disabled ? 0 : 1, boxShadow: !disabled && pulse ? ['0 0 15px rgba(34,197,94,0.4)', '0 0 35px rgba(34,197,94,0.8)', '0 0 15px rgba(34,197,94,0.4)'] : undefined }}
      exit={{ scale: 0.85, opacity: 0 }}
      transition={{ boxShadow: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' } }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <polygon points="5 3 19 12 5 21 5 3" />
      </svg>
      RUN CODE
    </motion.button>
  );
}

function NextBtn({ onClick, label = 'NEXT', color = 'cyan' }: { onClick: () => void; label?: string; color?: 'cyan' | 'green' | 'purple' | 'yellow' }) {
  const bg = {
    cyan:   'from-cyan-500 to-blue-600 shadow-[0_0_25px_rgba(34,211,238,0.5)]',
    green:  'from-emerald-500 to-green-500 shadow-[0_0_25px_rgba(34,197,94,0.5)]',
    purple: 'from-purple-600 to-fuchsia-600 shadow-[0_0_25px_rgba(168,85,247,0.5)]',
    yellow: 'from-amber-500 to-orange-500 shadow-[0_0_25px_rgba(245,158,11,0.5)]',
  }[color];
  return (
    <motion.button
      type="button" onClick={onClick}
      className={`z-40 inline-flex items-center gap-2 px-8 py-3 rounded-xl font-bold tracking-widest text-white bg-gradient-to-r ${bg} cursor-pointer hover:scale-[1.06] active:scale-96 transition-transform`}
      style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem' }}
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.4 }}
    >
      {label}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </motion.button>
  );
}

/* ═══════════ Particle for memory → console travel ═══════════ */
function DataParticle({ from, to, label, color }: { from: { x: number; y: number }; to: { x: number; y: number }; label: string; color: string }) {
  return (
    <motion.div
      className="fixed z-[90] pointer-events-none font-mono text-xs font-bold px-2 py-1 rounded-md"
      style={{ left: from.x, top: from.y, color, border: `1px solid ${color}88`, background: 'rgba(0,0,0,0.75)', boxShadow: `0 0 18px ${color}aa` }}
      initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
      animate={{ x: to.x - from.x, y: to.y - from.y, scale: [1, 1.2, 0.8], opacity: [1, 1, 0] }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      {label}
    </motion.div>
  );
}

/* ═══════════ Typewriter that animates code lines then enables RUN ═══════════ */
function useCodeTypewriter(totalChars: number, deps: unknown[]) {
  const [ready, setReady] = useState(false);
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    setReady(false);
    setTyped(0);
    let c = 0;
    const speed = 28;
    const iv = setInterval(() => {
      c += 1;
      setTyped(c);
      if (c >= totalChars) {
        clearInterval(iv);
        setReady(true);
      }
    }, speed);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { ready, typed };
}

/* ═══════════ STEP DEFINITIONS ═══════════ */
const STEPS: Step[] = [
  /* 1. PRINT */
  {
    key: 'print', num: '1', title: 'HELLO SPACESHIP', subtitle: 'Send your first message to the ship\'s computer! 🚀',
    lines: [
      { raw: 'print("Hello Spaceship!")', css: <><span className="text-cyan-500/60 mr-2 select-none">1</span>{K('print')}{W('(')}{S('Hello Spaceship!')}{W(')')}</> },
    ],
    runAction: 'console',
    onRun: () => ({ output: ['Hello Spaceship!', '', '✓ Transmission sent successfully.'] }),
  },
  /* 2. VARIABLES */
  {
    key: 'var', num: '2', title: 'VARIABLES (MEMORY BOX)', subtitle: 'Variables are like cargo boxes in the ship\'s memory 📦',
    lines: [
      { raw: 'pilot = "Commander"', css: <><span className="text-cyan-500/60 mr-2 select-none">1</span>{P('pilot')}{W(' = ')}{S('Commander')}</> },
    ],
    runAction: 'alloc',
    onRun: () => ({
      newRam: { pilot: { slot: 2, value: 'Commander', type: 'String', addr: '0x1012', color: TYPE_COLORS.String } },
      output: ['✓ Box created in memory.', '  → pilot = "Commander"', '', '🔍 Cargo Slot 0x1012 allocated.'],
    }),
  },
  /* 3. UPDATE VARIABLE */
  {
    key: 'update', num: '3', title: 'UPDATE THE BOX', subtitle: 'Same box, new cargo. No extra space needed! ⚡',
    lines: [
      { raw: 'pilot = "Space Ninja"', css: <><span className="text-cyan-500/60 mr-2 select-none">2</span>{P('pilot')}{W(' = ')}{S('Space Ninja')}</> },
    ],
    runAction: 'update',
    onRun: (ram) => ({
      newRam: { ...ram, pilot: { ...ram.pilot, value: 'Space Ninja' } },
      output: ['⚡ Overwriting slot 0x1012...', '✓ Cargo updated.', '  → pilot = "Space Ninja"'],
    }),
  },
  /* 4. USE THE VARIABLE */
  {
    key: 'read', num: '4', title: 'USE THE BOX', subtitle: 'Fetch the cargo from memory and print it.',
    lines: [
      { raw: 'print(pilot)', css: <><span className="text-cyan-500/60 mr-2 select-none">3</span>{K('print')}{W('(')}{P('pilot')}{W(')')}</> },
    ],
    runAction: 'read',
    onRun: (ram) => ({ output: ['→ Fetching from cargo 0x1012...', '', ram.pilot?.value || '?', '', '✓ Read complete.'] }),
  },
  /* 5. DATA TYPES */
  {
    key: 'types', num: '5', title: 'SHIP DATA TYPES', subtitle: 'Text, whole numbers, decimals, and switches! 🎛️',
    lines: [
      { raw: 'planet = "Mars"   # String (Text)',    css: <><span className="text-cyan-500/60 mr-2 select-none">1</span><span style={{ color: TYPE_COLORS.String }} className="font-bold">planet</span>{W(' = ')}{S('Mars')}<span className="text-gray-500 italic ml-2"># String (Text)</span></> },
      { raw: 'aliens = 3        # Integer (Whole)', css: <><span className="text-cyan-500/60 mr-2 select-none">2</span><span style={{ color: TYPE_COLORS.Integer }} className="font-bold">aliens</span>{W(' = ')}{N('3')}<span className="text-gray-500 italic ml-4"># Integer (Whole)</span></> },
      { raw: 'gravity = 3.72    # Float (Decimal)',   css: <><span className="text-cyan-500/60 mr-2 select-none">3</span><span style={{ color: TYPE_COLORS.Float }} className="font-bold">gravity</span>{W(' = ')}{N('3.72')}<span className="text-gray-500 italic ml-1"># Float (Decimal)</span></> },
      { raw: 'shields = True    # Boolean (Switch)',  css: <><span className="text-cyan-500/60 mr-2 select-none">4</span><span style={{ color: TYPE_COLORS.Boolean }} className="font-bold">shields</span>{W(' = ')}{K('True', 'text-green-300')}<span className="text-gray-500 italic ml-1"># Boolean (Switch)</span></> },
    ],
    runAction: 'multi-alloc',
    onRun: () => ({
      newRam: {
        planet:  { slot: 0, value: 'Mars', type: 'String',  addr: '0x1010', color: TYPE_COLORS.String },
        aliens:  { slot: 3, value: '3',    type: 'Integer', addr: '0x1013', color: TYPE_COLORS.Integer },
        gravity: { slot: 5, value: '3.72', type: 'Float',   addr: '0x1015', color: TYPE_COLORS.Float },
        shields: { slot: 7, value: 'True', type: 'Boolean', addr: '0x1017', color: TYPE_COLORS.Boolean },
      },
      output: [
        '✓ 4 ship components stored:',
        '  planet  → 0x1010 (String)',
        '  aliens  → 0x1013 (Integer)',
        '  gravity → 0x1015 (Float)',
        '  shields → 0x1017 (Boolean)',
      ],
    }),
  },
  /* 6. STRINGS */
  {
    key: 'strings', num: '6', title: 'COMBINING STRINGS', subtitle: 'Glue text together with + and use \\n for new lines 🧩',
    lines: [
      { raw: 'a = "Warp "',                 css: <><span className="text-cyan-500/60 mr-2 select-none">1</span>{P('a')}{W(' = ')}{S('Warp ')}</> },
      { raw: 'b = "Drive"',                 css: <><span className="text-cyan-500/60 mr-2 select-none">2</span>{P('b')}{W(' = ')}{S('Drive')}</> },
      { raw: 'full = a + b',                css: <><span className="text-cyan-500/60 mr-2 select-none">3</span>{P('full')}{W(' = ')}<span style={{ color: TYPE_COLORS.String }} className="font-bold">a</span>{W(' + ')}<span style={{ color: TYPE_COLORS.String }} className="font-bold">b</span></> },
      { raw: 'print(full)',                 css: <><span className="text-cyan-500/60 mr-2 select-none">4</span>{K('print')}{W('(')}{P('full')}{W(')')}</> },
      { raw: 'print("Alert\\nAliens!")',     css: <><span className="text-cyan-500/60 mr-2 select-none">5</span>{K('print')}{W('(')}<span className="text-yellow-300">"Alert<span className="text-white/80">{'\\n'}</span>Aliens!"</span>{W(')')}</> },
    ],
    runAction: 'read',
    onRun: (ram) => ({
      newRam: { ...ram, a: { slot: 1, value: 'Warp ', type: 'String', addr: '0x1011', color: TYPE_COLORS.String }, b: { slot: 4, value: 'Drive', type: 'String', addr: '0x1014', color: TYPE_COLORS.String }, full: { slot: 6, value: 'Warp Drive', type: 'String', addr: '0x1016', color: TYPE_COLORS.String } },
      output: [
        'Warp Drive',
        'Alert',
        'Aliens!',
        '',
        '✓ Strings glued together!',
      ],
    }),
  },
  /* 7. NUMBERS */
  {
    key: 'numbers', num: '7', title: 'NUMBERS & DECIMALS', subtitle: 'Fuel tanks and speed levels.',
    lines: [
      { raw: 'fuel = 100',       css: <><span className="text-cyan-500/60 mr-2 select-none">1</span><span style={{ color: TYPE_COLORS.Integer }} className="font-bold">fuel</span>{W(' = ')}{N('100')}<span className="text-gray-500 italic ml-2"># int</span></> },
      { raw: 'speed = 9.9',      css: <><span className="text-cyan-500/60 mr-2 select-none">2</span><span style={{ color: TYPE_COLORS.Float }} className="font-bold">speed</span>{W(' = ')}{N('9.9')}<span className="text-gray-500 italic ml-1"># float</span></> },
      { raw: 'print(fuel)',      css: <><span className="text-cyan-500/60 mr-2 select-none">3</span>{K('print')}{W('(')}<span style={{ color: TYPE_COLORS.Integer }} className="font-bold">fuel</span>{W(')')}</> },
      { raw: 'print(speed)',     css: <><span className="text-cyan-500/60 mr-2 select-none">4</span>{K('print')}{W('(')}<span style={{ color: TYPE_COLORS.Float }} className="font-bold">speed</span>{W(')')}</> },
    ],
    runAction: 'multi-alloc',
    onRun: (ram) => ({
      newRam: { ...ram, fuel: { slot: 9, value: '100', type: 'Integer', addr: '0x1019', color: TYPE_COLORS.Integer }, speed: { slot: 10, value: '9.9', type: 'Float', addr: '0x101a', color: TYPE_COLORS.Float } },
      output: ['100', '9.9', '', '✓ Ship stats stored.'],
    }),
  },
  /* 8. MATH */
  {
    key: 'math', num: '8', title: 'SPACE MATH', subtitle: 'Use operators: + (add), - (sub), * (mult), / (div) 🧮',
    lines: [
      { raw: 'lasers = 5',         css: <><span className="text-cyan-500/60 mr-2 select-none">1</span>{P('lasers')}{W(' = ')}{N('5')}</> },
      { raw: 'power = 10',         css: <><span className="text-cyan-500/60 mr-2 select-none">2</span>{P('power')}{W(' = ')}{N('10')}</> },
      { raw: 'print(lasers * power)', css: <><span className="text-cyan-500/60 mr-2 select-none">3</span>{K('print')}{W('(')}{P('lasers')}{W(' * ')}{P('power')}{W(')')}<span className="text-gray-500 italic ml-2"># multiply</span></> },
    ],
    runAction: 'read',
    onRun: (ram) => ({
      newRam: { ...ram, lasers: { slot: 9, value: '5', type: 'Integer', addr: '0x1019', color: TYPE_COLORS.Integer }, power: { slot: 10, value: '10', type: 'Integer', addr: '0x101a', color: TYPE_COLORS.Integer } },
      output: ['50', '', '✓ Total laser power = 50 ⚡'],
    }),
  },
  /* 9. BOOLEAN */
  {
    key: 'bool', num: '9', title: 'TRUE OR FALSE', subtitle: 'Booleans are answers to YES/NO questions! 🤔',
    lines: [
      { raw: 'is_safe = True',       css: <><span className="text-cyan-500/60 mr-2 select-none">1</span><span style={{ color: TYPE_COLORS.Boolean }} className="font-bold">is_safe</span>{W(' = ')}{K('True', 'text-green-300')}</> },
      { raw: 'enemy_seen = False',   css: <><span className="text-cyan-500/60 mr-2 select-none">2</span><span style={{ color: TYPE_COLORS.Boolean }} className="font-bold">enemy_seen</span>{W(' = ')}{K('False', 'text-red-300')}</> },
      { raw: 'print(100 > 50)',      css: <><span className="text-cyan-500/60 mr-2 select-none">3</span>{K('print')}{W('(')}{N('100')}{W(' > ')}{N('50')}{W(')')}</> },
    ],
    runAction: 'read',
    onRun: () => ({ output: ['True', '', '✓ 100 is indeed greater than 50!'] }),
  },
  /* 10. COMMENTS */
  {
    key: 'comments', num: '10', title: 'CREW NOTES (COMMENTS)', subtitle: 'Notes that the ship\'s computer ignores. Great for humans! 📝',
    lines: [
      { raw: '# This is a secret note', css: <><span className="text-cyan-500/60 mr-2 select-none">1</span>{C('# This is a secret note')}</> },
      { raw: 'print("Fly!")',           css: <><span className="text-cyan-500/60 mr-2 select-none">2</span>{K('print')}{W('(')}{S('Fly!')}{W(')')}</> },
      { raw: '"""',                     css: <><span className="text-cyan-500/60 mr-2 select-none">3</span><span className="text-gray-500 italic">"""</span></> },
      { raw: 'Multi-line notes',        css: <><span className="text-cyan-500/60 mr-2 select-none">4</span><span className="text-gray-500 italic">Multi-line notes</span></> },
      { raw: 'ignored by Python',       css: <><span className="text-cyan-500/60 mr-2 select-none">5</span><span className="text-gray-500 italic">ignored by Python</span></> },
      { raw: '"""',                     css: <><span className="text-cyan-500/60 mr-2 select-none">6</span><span className="text-gray-500 italic">"""</span></> },
    ],
    runAction: 'console',
    onRun: () => ({ output: ['Fly!', '', '✓ Notes were successfully ignored!'] }),
  },
];

/* ═══════════ Main Component ═══════════ */
export default function Level1Python({ onComplete }: { onComplete: () => void }) {
  const sfx = useSfx();
  const [idx, setIdx] = useState(0); // step index
  const [phase, setPhase] = useState<'idle' | 'ran'>('idle');
  const [ram, setRam] = useState<RamState>({});
  const [highlight, setHighlight] = useState<number[]>([]);
  const [travelKey, setTravelKey] = useState<string | null>(null);
  const [outLines, setOutLines] = useState<React.ReactNode[]>([]);
  const [particle, setParticle] = useState<null | { from: { x: number; y: number }; to: { x: number; y: number }; label: string; color: string }>(null);
  const [showXp, setShowXp] = useState(false);
  const [finished, setFinished] = useState(false);

  const step = STEPS[idx];
  const totalChars = useMemo(() => step.lines.reduce((sum, l) => sum + l.raw.length + 1, 0), [step]);
  const prevIdxRef = useRef(idx);
  const { ready: codeReady, typed: charsTyped } = useCodeTypewriter(totalChars, [idx]);

  // compute progressive text for each line based on global typed count
  const visibleLines = useMemo(() => {
    const out: { i: number; visible: string }[] = [];
    let remaining = charsTyped;
    for (let i = 0; i < step.lines.length; i++) {
      const line = step.lines[i];
      const len = line.raw.length;
      if (remaining <= 0) {
        out.push({ i, visible: '' });
      } else if (remaining >= len) {
        out.push({ i, visible: line.raw });
        remaining -= len + 1; // +1 for newline
      } else {
        out.push({ i, visible: line.raw.slice(0, remaining) });
        remaining = 0;
      }
    }
    return out;
  }, [charsTyped, step]);

  const fromRef = useRef<HTMLDivElement | null>(null);
  const toRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wasForward = idx > prevIdxRef.current;
    prevIdxRef.current = idx;
    // reset per-step when moving forward; when going back we keep 'ran'
    if (wasForward) {
      setPhase('idle');
      setOutLines([]);
    }
    setHighlight([]);
    setTravelKey(null);
    setShowXp(false);
  }, [idx]);

  const doRun = () => {
    if (!codeReady || phase === 'ran') return;
    sfx.click(); sfx.pulse();
    const result = step.onRun?.(ram) ?? { output: [] as string[] };

    // Allocate / update highlights
    if (step.runAction === 'alloc' && result.newRam) {
      const slot = Object.values(result.newRam)[0]?.slot;
      setHighlight(slot !== undefined ? [slot] : []);
      setTimeout(() => {
        setRam(result.newRam!);
        setOutLines(result.output.map((l, i) => <motion.div key={i} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.12 }}>{l}</motion.div>));
        sfx.success();
        setPhase('ran');
      }, 900);
    } else if (step.runAction === 'multi-alloc' && result.newRam) {
      const slots = Object.values(result.newRam).map((v) => v.slot);
      setHighlight(slots);
      setTimeout(() => {
        setRam(result.newRam!);
        setOutLines(result.output.map((l, i) => <motion.div key={i} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.08 }}>{l}</motion.div>));
        sfx.success();
        setPhase('ran');
      }, 1000);
    } else if (step.runAction === 'update' && result.newRam) {
      setHighlight([2]);
      setTravelKey('name');
      setTimeout(() => {
        setRam(result.newRam!);
        setOutLines(result.output.map((l, i) => <motion.div key={i} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.12 }}>{l}</motion.div>));
        sfx.success();
        setTimeout(() => setTravelKey(null), 500);
        setPhase('ran');
      }, 900);
    } else if (step.runAction === 'read') {
      // Read the primary variable for this step (first variable on LHS of step lines)
      const primaryVar = step.key === 'math' ? 'score' : step.key === 'strings' ? 'full' : 'name';
      const varSlot = document.querySelector(`[data-varname="${primaryVar}"]`);
      const cons = document.getElementById('console-target');
      if (varSlot && cons) {
        const a = varSlot.getBoundingClientRect();
        const b = cons.getBoundingClientRect();
        const info = result.newRam?.[primaryVar] ?? ram[primaryVar];
        setParticle({
          from: { x: a.left + a.width / 2, y: a.top + a.height / 2 },
          to:   { x: b.left + b.width / 2, y: b.top + b.height / 2 },
          label: info ? `"${info.value}"` : '""',
          color: info?.color ?? '#facc15',
        });
        setTimeout(() => setParticle(null), 950);
      }
      setTimeout(() => {
        setOutLines(result.output.map((l, i) => <motion.div key={i} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.15 }}>{l}</motion.div>));
        if (result.newRam) setRam(result.newRam);
        sfx.success();
        setPhase('ran');
      }, 900);
    } else {
      // plain console
      setOutLines(result.output.map((l, i) => <motion.div key={i} initial={{ x: -10, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.12 }}>{l}</motion.div>));
      if (result.newRam) setRam(result.newRam);
      sfx.success();
      setPhase('ran');
    }

    // on last step, show XP after success
    if (idx === STEPS.length - 1) {
      setTimeout(() => { setShowXp(true); sfx.xp(); }, 1300);
    }
  };

  const computeRamUpTo = (targetIdx: number) => {
    // Re-run all step onRuns silently up to (and including) targetIdx to compute expected RAM state
    let cur: RamState = {};
    for (let i = 0; i <= targetIdx; i++) {
      const s = STEPS[i];
      const res = s.onRun?.(cur);
      if (res?.newRam) cur = res.newRam;
    }
    return cur;
  };

  const goNext = () => {
    sfx.click();
    if (idx < STEPS.length - 1) setIdx(idx + 1);
    else setFinished(true);
  };

  const goBack = () => {
    sfx.click();
    if (finished) {
      setFinished(false);
      setShowXp(false);
      setPhase('ran');
      const prevRam = computeRamUpTo(STEPS.length - 1);
      setRam(prevRam);
      return;
    }
    if (idx === 0) return;
    const prevIdx = idx - 1;
    setIdx(prevIdx);
    setPhase('ran');
    setOutLines([]);
    setHighlight([]);
    setTravelKey(null);
    setShowXp(false);
    const prevRam = computeRamUpTo(prevIdx);
    setRam(prevRam);
  };

  if (finished) {
    return (
      <Shell>
        <div className="relative z-10 h-full w-full flex flex-col items-center justify-center gap-6 px-6">
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 160 }} className="text-center">
            <motion.div
              className="flex justify-center mb-4"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7 20h10M12 20v-7" stroke="#d946ef" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M5 9l7-6 7 6v3a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9z" stroke="#d946ef" strokeWidth="1.5" strokeLinejoin="round" fill="rgba(217,70,239,0.15)" />
                <path d="M9 13h6" stroke="#d946ef" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="12" cy="4" r="1.5" fill="#facc15" />
              </svg>
            </motion.div>
            <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-400 to-pink-400 tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>LEVEL 1 COMPLETE</h1>
            <p className="text-purple-200/80 mt-3 text-lg" style={{ fontFamily: 'var(--font-body)' }}>You now understand variables, memory, types and math.</p>
          </motion.div>
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}
            className="flex items-center gap-4 px-6 py-4 rounded-2xl border border-fuchsia-400/60 bg-black/60 backdrop-blur-md shadow-[0_0_40px_rgba(217,70,239,0.4)]">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z" fill="#facc15" />
            </svg>
            <div>
              <div className="text-fuchsia-200 font-black tracking-wider" style={{ fontFamily: 'var(--font-display)' }}>+250 XP · MEMORY MASTER BADGE</div>
              <div className="text-fuchsia-300/80 text-xs tracking-widest" style={{ fontFamily: 'var(--font-body)' }}>Python Basics unlocked</div>
            </div>
          </motion.div>
          <div className="flex items-center gap-3">
            <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
              type="button" onClick={goBack}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold tracking-widest text-white/80 border border-white/20 bg-white/5 hover:bg-white/10 cursor-pointer hover:scale-[1.04] active:scale-95 transition-transform"
              style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              BACK
            </motion.button>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
              <NextBtn onClick={onComplete} label="CONTINUE" color="purple" />
            </motion.div>
          </div>
        </div>
      </Shell>
    );
  }

  const showRam = step.key !== 'print'; // RAM is visible from step 2 onward

  return (
    <Shell mood="rgba(59,130,246,0.2)">
      <div className="relative z-10 h-full w-full flex flex-col items-center px-4 py-8 gap-6 overflow-auto">
        {/* Step header */}
        <div className="text-center pt-2">
          <div className="text-[10px] md:text-xs tracking-[0.4em] text-cyan-400/70 mb-1" style={{ fontFamily: 'var(--font-display)' }}>LEVEL 1 · STEP {step.num} / {STEPS.length}</div>
          <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>{step.title}</h2>
          <p className="text-cyan-200/70 mt-1 text-xs md:text-sm max-w-xl mx-auto" style={{ fontFamily: 'var(--font-body)' }}>{step.subtitle}</p>
        </div>

        {/* progress bar */}
        <div className="w-full max-w-2xl h-1.5 bg-cyan-900/30 rounded-full overflow-hidden">
          <motion.div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500" initial={{ width: 0 }} animate={{ width: `${((idx + (phase === 'ran' ? 1 : 0)) / STEPS.length) * 100}%` }} transition={{ duration: 0.5 }} />
        </div>

        {/* Code + console column */}
        <div className="flex flex-col xl:flex-row items-start justify-center gap-6 mt-2 w-full">
          <div ref={fromRef}>
            <CodeWindow title="main.py" typing={!codeReady} flash={phase === 'ran'}>
              {codeReady
                ? step.lines.map((ln, i) => <div key={i} className="whitespace-pre">{ln.css}</div>)
                : visibleLines.map((vl) => (
                    <div key={vl.i} className="whitespace-pre">
                      <span className="text-cyan-500/60 mr-2 select-none">{vl.i + 1}</span>
                      <span className="text-cyan-100/90">{vl.visible}</span>
                      {vl.visible.length > 0 && vl.i === visibleLines.find(v => v.visible.length < step.lines[v.i].raw.length)?.i && (
                        <span className="inline-block w-1.5 h-4 ml-0.5 translate-y-0.5 bg-cyan-200 animate-pulse" />
                      )}
                    </div>
                  ))
              }
            </CodeWindow>

            <div className="flex justify-center items-center gap-3 mt-5 min-h-[52px]">
              {idx > 0 && phase === 'ran' && (
                <motion.button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold tracking-widest text-white/80 border border-white/20 bg-white/5 hover:bg-white/10 cursor-pointer hover:scale-[1.04] active:scale-95 transition-transform"
                  style={{ fontFamily: 'var(--font-display)', fontSize: '0.75rem' }}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  BACK
                </motion.button>
              )}
              {phase !== 'ran'
                ? <RunBtn disabled={!codeReady} onClick={doRun} pulse={codeReady} />
                : <NextBtn onClick={goNext} label={idx === STEPS.length - 1 ? 'FINISH' : 'NEXT'} color="cyan" />
              }
            </div>
          </div>

          <div id="console-target" ref={toRef}>
            <Console lines={outLines} />
          </div>
        </div>

        {/* RAM Module (only for relevant steps) */}
        <AnimatePresence>
          {showRam && (
            <motion.div
              key="ram"
              id="mem-slot-name"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <RamModule ram={ram} highlightSlots={highlight} travelingKey={travelKey} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showXp && (
            <motion.div className="fixed inset-0 z-[80] flex items-center justify-center pointer-events-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div
                className="px-8 py-5 rounded-2xl border border-fuchsia-400/60 bg-black/80 backdrop-blur-md shadow-[0_0_60px_rgba(217,70,239,0.55)] text-center"
                initial={{ scale: 0.6 }} animate={{ scale: [0.6, 1.15, 1] }} transition={{ duration: 0.8, times: [0, 0.7, 1] }}
              >
                <div className="text-5xl mb-2">🏆</div>
                <div className="text-fuchsia-200 font-black tracking-wider text-lg">LEVEL 1 COMPLETE</div>
                <div className="text-fuchsia-300/80 text-xs tracking-widest mt-1">+250 XP</div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {particle && <DataParticle from={particle.from} to={particle.to} label={particle.label} color={particle.color} />}
      </div>
    </Shell>
  );
}
