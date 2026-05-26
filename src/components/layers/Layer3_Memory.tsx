import React, { useState, useEffect } from 'react';
import { InfoCard } from '../InfoCard';
import { TipCard } from '../TipCard';
import { Play, Square, CircleDot, ArrowRight, Clock, Database } from 'lucide-react';
import { parseMarkdown } from '../../utils/markdown';

export const Layer3_Memory: React.FC = () => {
  // === Gated D Latch state ===
  const [dLatchD, setDLatchD] = useState<number>(0);
  const [dLatchCLK, setDLatchCLK] = useState<number>(0);
  const [dLatchQ, setDLatchQ] = useState<number>(0);

  // Clock variables
  const [isAutoTick, setIsAutoTick] = useState<boolean>(false);
  const [clockSpeed, setClockSpeed] = useState<number>(1); // Hz (cycles/second)
  const [clockState, setClockState] = useState<'LOW' | 'HIGH'>('LOW');
  const [tickCount, setTickCount] = useState<number>(0);

  // 1-Bit Register Sandbox variables
  const [inputBit, setInputBit] = useState<number>(1);
  const [loadWire, setLoadWire] = useState<number>(0);
  const [storedBit, setStoredBit] = useState<number>(0);
  const [showBlueprint, setShowBlueprint] = useState<boolean>(false);


  // RAM8 variables (8 registers, each storing 8-bit unsigned integer: 0-255)
  const [ramCells, setRamCells] = useState<number[]>([42, 0, 108, 0, 7, 255, 0, 15]);
  const [targetAddress, setTargetAddress] = useState<number>(2);
  const [ramInputVal, setRamInputVal] = useState<number>(85);
  const [ramLoadWire, setRamLoadWire] = useState<number>(0);
  
  // Animation flags
  const [justTicked, setJustTicked] = useState<boolean>(false);

  // Gated D Latch transparent logic: When CLK=1 Q tracks D; when CLK=0 Q is locked
  const handleLatchDChange = (newD: number) => {
    setDLatchD(newD);
    if (dLatchCLK === 1) setDLatchQ(newD);
  };

  const handleLatchCLKChange = (newCLK: number) => {
    setDLatchCLK(newCLK);
    if (newCLK === 1) setDLatchQ(dLatchD);
  };

  // Auto Ticking Engine
  useEffect(() => {
    let timer: any = null;
    if (isAutoTick) {
      // Each cycle has a LOW and HIGH phase. So period is 1000 / clockSpeed
      // We flip state every half-period.
      const halfPeriod = 1000 / (clockSpeed * 2);
      timer = setInterval(() => {
        setClockState(prev => {
          const nextState = prev === 'LOW' ? 'HIGH' : 'LOW';
          if (nextState === 'HIGH') {
            // Rising edge! Trigger storage write
            triggerClockEdge();
          }
          return nextState;
        });
      }, halfPeriod);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isAutoTick, clockSpeed, inputBit, loadWire, ramInputVal, ramLoadWire, targetAddress]);

  // Handle manual ticking
  const handleManualTick = () => {
    if (isAutoTick) return;
    
    // Simulate full pulse cycle (LOW -> HIGH -> LOW)
    setClockState('HIGH');
    triggerClockEdge();
    
    setTimeout(() => {
      setClockState('LOW');
    }, 250);
  };

  // The actual sequential logic core triggered strictly on RISING EDGE
  const triggerClockEdge = () => {
    setTickCount(prev => prev + 1);
    setJustTicked(true);
    setTimeout(() => setJustTicked(false), 300);

    // 1. Sandbox Register logic
    if (loadWire === 1) {
      setStoredBit(inputBit);
    }

    // 2. RAM8 logic
    if (ramLoadWire === 1) {
      setRamCells(prev => {
        const updated = [...prev];
        updated[targetAddress] = ramInputVal;
        return updated;
      });
    }
  };

  const to8BitBin = (num: number): string => {
    return num.toString(2).padStart(8, '0');
  };

  // ========== GATED D LATCH BLUEPRINT SVG ==========
  const renderLatchBlueprintSVG = () => {
    // Derived intermediate signals
    const notD = dLatchD === 1 ? 0 : 1;     // !D
    const sSignal = dLatchD === 1 && dLatchCLK === 1 ? 1 : 0;    // S = D AND CLK
    const rSignal = notD === 1 && dLatchCLK === 1 ? 1 : 0;        // R = !D AND CLK
    const qOut = dLatchQ;                   // Q output
    const nqOut = qOut === 1 ? 0 : 1;       // !Q output

    // Wire helper: all wires animate, active ones glow colored
    const drawWire = (d: string, isActive: boolean, colorType: 'cyan' | 'green' | 'pink' | 'purple' | 'amber') => {
      const colorMap: Record<string, string> = {
        cyan: '#06b6d4',
        green: '#10b981',
        pink: '#ec4899',
        purple: '#a855f7',
        amber: '#f59e0b',
      };
      const color = isActive ? colorMap[colorType] : '#334155';
      const opacity = isActive ? 1 : 0.4;
      return (
        <g>
          <path d={d} fill="none" stroke="#090e1a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
          <path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={isActive ? 3 : 2}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={opacity}
            className="animate-signal"
            style={isActive ? { filter: 'url(#neon-glow)' } : undefined}
          />
        </g>
      );
    };

    // Compact gate shape helpers
    const renderNOT = (cx: number, cy: number, isActive: boolean) => {
      const c = isActive ? '#06b6d4' : '#475569';
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <rect x="-20" y="-14" width="40" height="28" rx="4"
            fill="rgba(9,14,26,0.9)" stroke={c} strokeWidth="1.5"
            style={isActive ? { filter: 'url(#neon-glow)' } : undefined} />
          <polygon points="-8,-7 8,0 -8,7" fill="none" stroke={c} strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="10" cy="0" r="2.5" fill="#090e1a" stroke={c} strokeWidth="1.5" />
          <text x="0" y="20" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">NOT</text>
        </g>
      );
    };

    const renderAND = (cx: number, cy: number, isActive: boolean, label?: string) => {
      const c = isActive ? '#10b981' : '#475569';
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <rect x="-22" y="-16" width="44" height="32" rx="4"
            fill="rgba(9,14,26,0.9)" stroke={c} strokeWidth="1.5"
            style={isActive ? { filter: 'url(#neon-glow)' } : undefined} />
          <path d="M -10 -9 L 2 -9 A 9 9 0 0 1 2 9 L -10 9 Z" fill="none" stroke={c} strokeWidth="1.5" strokeLinejoin="round" />
          <text x="0" y="24" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">{label ?? 'AND'}</text>
        </g>
      );
    };

    const renderNOR = (cx: number, cy: number, isActive: boolean, label?: string) => {
      const c = isActive ? '#a855f7' : '#475569';
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <rect x="-22" y="-16" width="44" height="32" rx="4"
            fill="rgba(9,14,26,0.9)" stroke={c} strokeWidth="1.5"
            style={isActive ? { filter: 'url(#neon-glow)' } : undefined} />
          {/* OR shape */}
          <path d="M -10 -9 Q -2 -9 6 0 Q -2 9 -10 9 Q -4 0 -10 -9 Z" fill="none" stroke={c} strokeWidth="1.5" strokeLinejoin="round" />
          {/* NOT bubble */}
          <circle cx="10" cy="0" r="2.5" fill="#090e1a" stroke={c} strokeWidth="1.5" />
          <text x="0" y="24" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">{label ?? 'NOR'}</text>
        </g>
      );
    };

    return (
      <svg viewBox="0 0 600 400" width="100%" height="100%" className="max-h-[380px]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="latch-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <style>{`
          @keyframes latchSignal { to { stroke-dashoffset: -20; } }
          .animate-signal { stroke-dasharray: 6 4; animation: latchSignal 1.5s linear infinite; }
        `}</style>

        {/* Grid background */}
        <g opacity="0.04">
          {Array.from({ length: 20 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 20} x2="600" y2={i * 20} stroke="#cbd5e1" strokeWidth="1" />
          ))}
          {Array.from({ length: 30 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 20} y1="0" x2={i * 20} y2="400" stroke="#cbd5e1" strokeWidth="1" />
          ))}
        </g>

        {/* ====================== WIRES ====================== */}
        {/* D input → NOT gate */}
        {drawWire('M 60 120 L 140 120', dLatchD === 1, 'cyan')}
        {/* D input → AND1 top input */}
        {drawWire('M 60 120 L 60 175 L 220 175', dLatchD === 1, 'cyan')}
        {/* NOT gate output → AND2 top input */}
        {drawWire('M 180 120 L 220 120', notD === 1, 'cyan')}
        {/* CLK → AND1 bottom input */}
        {drawWire('M 60 310 L 185 310 L 185 188', dLatchCLK === 1, 'green')}
        {/* CLK → AND2 bottom input */}
        {drawWire('M 185 310 L 185 133', dLatchCLK === 1, 'green')}
        {/* AND1 (S) → NOR1 top input */}
        {drawWire('M 265 120 L 320 120', sSignal === 1, 'pink')}
        {/* AND2 (R) → NOR2 top input */}
        {drawWire('M 265 175 L 320 175', rSignal === 1, 'pink')}
        {/* NOR1 output (Q) → output terminal */}
        {drawWire('M 366 120 L 540 120', qOut === 1, 'purple')}
        {/* NOR2 output (!Q) → output terminal */}
        {drawWire('M 366 175 L 540 175', nqOut === 1, 'amber')}
        {/* Q feedback: NOR1 → NOR2 bottom input (cross-coupled) */}
        {drawWire('M 366 120 L 400 120 L 400 90 L 300 90 L 300 165 L 320 165', qOut === 1, 'purple')}
        {/* !Q feedback: NOR2 → NOR1 bottom input (cross-coupled) */}
        {drawWire('M 366 175 L 400 175 L 400 210 L 300 210 L 300 130 L 320 130', nqOut === 1, 'amber')}

        {/* Via dots at junctions */}
        <circle cx="60" cy="120" r="4" fill={dLatchD === 1 ? '#06b6d4' : '#334155'} />
        <circle cx="185" cy="310" r="4" fill={dLatchCLK === 1 ? '#10b981' : '#334155'} />
        <circle cx="366" cy="120" r="4" fill={qOut === 1 ? '#a855f7' : '#334155'} />
        <circle cx="366" cy="175" r="4" fill={nqOut === 1 ? '#f59e0b' : '#334155'} />
        <circle cx="400" cy="120" r="4" fill={qOut === 1 ? '#a855f7' : '#334155'} />
        <circle cx="400" cy="175" r="4" fill={nqOut === 1 ? '#f59e0b' : '#334155'} />

        {/* ====================== COMPONENTS ====================== */}
        {/* D input node (interactive) */}
        <g className="cursor-pointer select-none" onClick={() => handleLatchDChange(dLatchD === 1 ? 0 : 1)}>
          <circle cx="60" cy="120" r="20" fill="#070a13" stroke="#06b6d4"
            strokeWidth={dLatchD === 1 ? 2.5 : 1.5}
            style={dLatchD === 1 ? { filter: 'url(#latch-glow)' } : undefined} />
          <text x="60" y="115" textAnchor="middle" fill="#06b6d4" fontSize="10" fontWeight="bold" fontFamily="monospace">D</text>
          <text x="60" y="126" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="black" fontFamily="monospace">{dLatchD}</text>
          <text x="60" y="148" textAnchor="middle" fill="#64748b" fontSize="7.5" fontFamily="sans-serif">กดสลับ</text>
        </g>

        {/* CLK input node (interactive) */}
        <g className="cursor-pointer select-none" onClick={() => handleLatchCLKChange(dLatchCLK === 1 ? 0 : 1)}>
          <rect x="20" y="295" width="70" height="30" rx="6" fill="#070a13" stroke="#10b981"
            strokeWidth={dLatchCLK === 1 ? 2.5 : 1.5}
            style={dLatchCLK === 1 ? { filter: 'url(#latch-glow)' } : undefined} />
          <text x="55" y="307" textAnchor="middle" fill="#10b981" fontSize="8" fontWeight="bold" fontFamily="monospace">CLK (Enable)</text>
          <text x="55" y="319" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontWeight="black" fontFamily="monospace">{dLatchCLK === 1 ? '1 — OPEN' : '0 — LOCK'}</text>
        </g>

        {/* NOT gate (!D) */}
        {renderNOT(160, 120, notD === 1)}
        <text x="160" y="100" textAnchor="middle" fill="#64748b" fontSize="7.5" fontFamily="monospace">!D</text>

        {/* AND gate 1 (S = D AND CLK) */}
        {renderAND(243, 120, sSignal === 1, 'AND')}
        <text x="243" y="100" textAnchor="middle" fill="#64748b" fontSize="7.5" fontFamily="monospace">S</text>

        {/* AND gate 2 (R = !D AND CLK) */}
        {renderAND(243, 175, rSignal === 1, 'AND')}
        <text x="243" y="155" textAnchor="middle" fill="#64748b" fontSize="7.5" fontFamily="monospace">R</text>

        {/* NOR1 (Q output) */}
        {renderNOR(343, 120, qOut === 1, 'NOR')}
        <text x="343" y="100" textAnchor="middle" fill="#a855f7" fontSize="7.5" fontFamily="monospace">Q</text>

        {/* NOR2 (!Q output) */}
        {renderNOR(343, 175, nqOut === 1, 'NOR')}
        <text x="343" y="155" textAnchor="middle" fill="#f59e0b" fontSize="7.5" fontFamily="monospace">!Q</text>

        {/* Q output terminal */}
        <g>
          <rect x="490" y="104" width="60" height="32" rx="6" fill="#070a13" stroke={qOut === 1 ? '#a855f7' : '#334155'}
            strokeWidth="1.5" style={qOut === 1 ? { filter: 'url(#latch-glow)' } : undefined} />
          <text x="520" y="117" textAnchor="middle" fill="#a855f7" fontSize="9" fontWeight="bold" fontFamily="monospace">Q = {qOut}</text>
          <text x="520" y="129" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="sans-serif">{qOut === 1 ? 'เก็บค่า HIGH' : 'เก็บค่า LOW'}</text>
        </g>

        {/* !Q output terminal */}
        <g>
          <rect x="490" y="159" width="60" height="32" rx="6" fill="#070a13" stroke={nqOut === 1 ? '#f59e0b' : '#334155'}
            strokeWidth="1.5" style={nqOut === 1 ? { filter: 'url(#latch-glow)' } : undefined} />
          <text x="520" y="172" textAnchor="middle" fill="#f59e0b" fontSize="9" fontWeight="bold" fontFamily="monospace">!Q = {nqOut}</text>
          <text x="520" y="184" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="sans-serif">ค่าตรงกันข้าม</text>
        </g>

        {/* Feedback arc labels */}
        <text x="302" y="85" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">Q feedback</text>
        <text x="302" y="222" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">!Q feedback</text>

        {/* Status label */}
        <text x="300" y="360" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="sans-serif">
          {dLatchCLK === 1 ? `⚡ CLK เปิด — Q กำลังติดตาม D = ${dLatchD}` : `🔒 CLK ปิด — Q ล็อกค่าเดิมไว้ที่ ${dLatchQ}`}
        </text>
      </svg>
    );
  };

  const renderRegisterBlueprintSVG = () => {
    const activeIN = inputBit === 1;
    const activeLOAD = loadWire === 1;
    const activeFeedback = storedBit === 1;
    const activeMuxOut = loadWire === 1 ? inputBit === 1 : storedBit === 1;
    const activeQ = storedBit === 1;
    const activeCLK = clockState === 'HIGH';

    // PCB-style double-layer wire — always animated, active ones glow
    const drawWire = (d: string, isActive: boolean, colorType: 'cyan' | 'green' | 'pink' | 'purple') => {
      const colorMap: Record<string, string> = {
        cyan: '#06b6d4', green: '#10b981', pink: '#ec4899', purple: '#a855f7',
      };
      const color = isActive ? colorMap[colorType] : '#334155';
      const opacity = isActive ? 1 : 0.4;
      return (
        <g>
          {/* Dark background PCB track */}
          <path d={d} fill="none" stroke="#090e1a" strokeWidth="6"
            strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
          {/* Active signal core */}
          <path d={d} fill="none" stroke={color} strokeWidth={isActive ? 3 : 2}
            strokeLinecap="round" strokeLinejoin="round" opacity={opacity}
            className="animate-signal"
            style={isActive ? { filter: 'url(#reg-glow)' } : undefined} />
        </g>
      );
    };

    // Via junction dot
    const via = (cx: number, cy: number, active: boolean, colorType: 'cyan' | 'green' | 'pink' | 'purple') => {
      const colorMap: Record<string, string> = {
        cyan: '#06b6d4', green: '#10b981', pink: '#ec4899', purple: '#a855f7',
      };
      const c = active ? colorMap[colorType] : '#475569';
      return (
        <g>
          <circle cx={cx} cy={cy} r="5" fill="#090a12" stroke={c} strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r="2" fill={c} />
        </g>
      );
    };

    return (
      <svg viewBox="0 0 600 330" width="100%" height="100%" className="max-h-[340px]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="reg-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <style>{`
          @keyframes regSignal { to { stroke-dashoffset: -20; } }
          .animate-signal { stroke-dasharray: 6 4; animation: regSignal 1.5s linear infinite; }
        `}</style>

        {/* PCB grid */}
        <g opacity="0.04">
          {Array.from({ length: 17 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 20} x2="600" y2={i * 20} stroke="#cbd5e1" strokeWidth="1" />
          ))}
          {Array.from({ length: 30 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 20} y1="0" x2={i * 20} y2="330" stroke="#cbd5e1" strokeWidth="1" />
          ))}
        </g>

        {/* =================== WIRES =================== */}
        {/* IN → MUX upper (new data) input */}
        {drawWire('M 75 130 L 75 148 L 190 148', activeIN, 'cyan')}
        {/* LOAD → MUX Select input */}
        {drawWire('M 110 270 L 230 270 L 230 182', activeLOAD, 'green')}
        {/* Q feedback → arc over top → MUX lower (hold) input */}
        {drawWire('M 500 165 L 545 165 L 545 55 L 165 55 L 165 172 L 190 172', activeFeedback, 'pink')}
        {/* MUX output → DFF D pin */}
        {drawWire('M 268 160 L 330 160', activeMuxOut, 'cyan')}
        {/* DFF Q pin → Q output badge */}
        {drawWire('M 418 160 L 465 160', activeQ, 'pink')}
        {/* CLK → DFF clock pin */}
        {drawWire('M 374 275 L 374 200', activeCLK, 'purple')}

        {/* Via junction: Q feedback split */}
        {via(500, 165, activeFeedback, 'pink')}

        {/* =================== COMPONENTS =================== */}

        {/* INPUT IN — interactive toggle */}
        <g className="cursor-pointer select-none" onClick={() => setInputBit(inputBit === 1 ? 0 : 1)}>
          <rect x="35" y="112" width="80" height="36" rx="6"
            fill="#070a13" stroke={activeIN ? '#06b6d4' : '#1e293b'} strokeWidth={activeIN ? 2 : 1.5}
            style={activeIN ? { filter: 'url(#reg-glow)' } : undefined} />
          <text x="75" y="127" textAnchor="middle" fill="#06b6d4" fontSize="9" fontWeight="bold" fontFamily="monospace">INPUT IN</text>
          <text x="75" y="141" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="black" fontFamily="monospace">{inputBit}</text>
          <text x="75" y="156" textAnchor="middle" fill="#64748b" fontSize="7.5" fontFamily="sans-serif">คลิกสลับ</text>
        </g>

        {/* MUX — trapezoid, oriented top=wide bottom=narrow pointing right */}
        <g transform="translate(230, 160)">
          <polygon
            points="-38,-20 38,-20 24,22 -24,22"
            fill="rgba(9,14,26,0.9)" stroke={activeLOAD ? '#10b981' : '#334155'} strokeWidth="1.5"
            style={activeLOAD ? { filter: 'url(#reg-glow)' } : undefined}
          />
          <text x="0" y="4" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold" fontFamily="monospace">MUX</text>
          {activeLOAD ? (
            <line x1="22" y1="12" x2="0" y2="0" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <line x1="-22" y1="-12" x2="0" y2="0" stroke="#ec4899" strokeWidth="2" strokeLinecap="round" />
          )}
          {/* Port labels */}
          <text x="-32" y="-10" fill="#64748b" fontSize="7" fontFamily="monospace">IN</text>
          <text x="-32" y="18" fill="#64748b" fontSize="7" fontFamily="monospace">Q↺</text>
        </g>

        {/* Floating label between MUX and wire junction */}
        <text x="299" y="155" fill="#64748b" fontSize="7.5" fontFamily="monospace">mux→D</text>

        {/* D-FLIP-FLOP box */}
        <g transform="translate(330, 125)">
          <rect x="0" y="0" width="88" height="70" rx="6"
            fill="#070a13"
            stroke={justTicked && loadWire === 1 ? '#10b981' : '#334155'}
            strokeWidth={justTicked && loadWire === 1 ? 2 : 1.5}
            style={justTicked && loadWire === 1 ? { filter: 'url(#reg-glow)' } : undefined}
          />
          <text x="44" y="16" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontWeight="bold" fontFamily="monospace">D-FLIP-FLOP</text>
          <text x="44" y="40" textAnchor="middle" fill="#e2e8f0" fontSize="18" fontWeight="black" fontFamily="monospace">{storedBit}</text>
          {/* D pin label */}
          <text x="6" y="40" fill="#64748b" fontSize="8" fontFamily="monospace">D</text>
          {/* Q pin label */}
          <text x="82" y="40" fill="#64748b" fontSize="8" fontFamily="monospace" textAnchor="end">Q</text>
          {/* CLK triangle notch */}
          <polygon points="36,70 44,61 52,70" fill="none" stroke="#a855f7" strokeWidth="1.5" />
        </g>

        {/* Q OUTPUT badge */}
        <g>
          <rect x="465" y="143" width="80" height="34" rx="6"
            fill="#070a13" stroke={activeQ ? '#ec4899' : '#1e293b'} strokeWidth={activeQ ? 2 : 1.5}
            style={activeQ ? { filter: 'url(#reg-glow)' } : undefined} />
          <text x="505" y="156" textAnchor="middle" fill="#ec4899" fontSize="9" fontWeight="bold" fontFamily="monospace">Q = {storedBit}</text>
          <text x="505" y="169" textAnchor="middle" fill="#64748b" fontSize="7.5" fontFamily="sans-serif">ความจำ</text>
        </g>

        {/* LOAD switch */}
        <g className="cursor-pointer select-none" onClick={() => setLoadWire(loadWire === 1 ? 0 : 1)}>
          <rect x="70" y="257" width="80" height="28" rx="5"
            fill="#070a13" stroke={activeLOAD ? '#10b981' : '#1e293b'} strokeWidth={activeLOAD ? 2 : 1.5}
            style={activeLOAD ? { filter: 'url(#reg-glow)' } : undefined} />
          <text x="110" y="268" textAnchor="middle" fill="#10b981" fontSize="8" fontWeight="bold" fontFamily="monospace">LOAD = {loadWire}</text>
          <text x="110" y="279" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="sans-serif">{activeLOAD ? 'เขียน' : 'ล็อก'}</text>
        </g>

        {/* CLK button */}
        <g className={`select-none ${isAutoTick ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`} onClick={handleManualTick}>
          <rect x="332" y="258" width="84" height="30" rx="5"
            fill="#070a13" stroke={activeCLK ? '#a855f7' : '#1e293b'} strokeWidth={activeCLK ? 2 : 1.5}
            style={activeCLK ? { filter: 'url(#reg-glow)' } : undefined} />
          <text x="374" y="270" textAnchor="middle" fill="#a855f7" fontSize="8" fontWeight="bold" fontFamily="monospace">CLK {activeCLK ? '▲ HIGH' : '▼ LOW'}</text>
          <text x="374" y="281" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="sans-serif">{isAutoTick ? 'ออโต้' : 'คลิกเคาะ'}</text>
        </g>

        {/* Status banner */}
        <text x="300" y="22" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="sans-serif">
          {activeLOAD
            ? `⚡ กำลังเขียน IN=${inputBit} เข้าสู่ DFF — เคาะ CLK เพื่อบันทึก`
            : `🔒 LOAD=0 — วนลูปป้อนกลับล็อกค่า Q=${storedBit} ไว้ในวงจร`}
        </text>
      </svg>
    );
  };

  return (
    <div className="flex flex-col gap-6">

      {/* ============= SECTION 0: Flip-Flop Gate-Level Blueprint ============= */}
      <div className="glass-panel p-5 rounded-2xl border border-cyber-border flex flex-col gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Hardware Layer 3 — Building Blocks</span>
          <h3 className="text-sm font-bold font-mono text-white tracking-wide">จุดเริ่มต้นหน่วยความจำ: ประตูสลักล็อกข้อมูล (Gated D Latch)</h3>
          <p className="text-xs text-slate-400 font-sans leading-relaxed mt-1">
            หน่วยความจำทุกบิตในคอมพิวเตอร์เริ่มต้นจากการ <strong className="text-white">ป้อนกลับสัญญาณเอาต์พุตกลับเข้าหาอินพุตตัวเอง</strong> ผ่าน NOR Gate สองตัวที่เชื่อมไขว้กัน ทำให้เกิดสภาวะ "ล็อกค่า" ที่เสถียรได้โดยไม่ต้องใช้แหล่งจ่ายไฟพิเศษ!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Blueprint SVG */}
          <div className="lg:col-span-8 relative">
            {renderLatchBlueprintSVG()}
            <div className="absolute bottom-2 left-2">
              <div className="text-[9px] font-mono text-slate-500 bg-slate-900/80 px-2 py-1 rounded border border-slate-800">
                💡 กดคลิกที่ <span className="text-cyan-400 font-bold">D</span> หรือ <span className="text-green-400 font-bold">CLK</span> เพื่อดูการเปลี่ยนแปลงวงจร
              </div>
            </div>
          </div>

          {/* Side controls + truth display */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            {/* Interactive toggles */}
            <div className="flex flex-col gap-2 bg-cyber-bg/50 p-3 rounded-xl border border-cyber-border/40">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">สวิตช์อินพุต</span>
              {/* D button */}
              <button
                onClick={() => handleLatchDChange(dLatchD === 1 ? 0 : 1)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border transition-all duration-200 cursor-pointer ${
                  dLatchD === 1 ? 'bg-cyber-cyan/10 border-cyber-cyan text-white' : 'bg-transparent border-slate-800 text-slate-400'
                }`}
              >
                <span className="font-mono font-bold text-sm">D = {dLatchD}</span>
                <span className="text-[10px] text-slate-500">สัญญาณข้อมูลเข้า</span>
              </button>
              {/* CLK button */}
              <button
                onClick={() => handleLatchCLKChange(dLatchCLK === 1 ? 0 : 1)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border transition-all duration-200 cursor-pointer ${
                  dLatchCLK === 1 ? 'bg-emerald-500/10 border-emerald-500 text-white' : 'bg-transparent border-slate-800 text-slate-400'
                }`}
              >
                <span className="font-mono font-bold text-sm">CLK = {dLatchCLK}</span>
                <span className="text-[10px] text-slate-500">{dLatchCLK === 1 ? 'เปิดรับข้อมูล' : 'ล็อกค่าเดิม'}</span>
              </button>
            </div>

            {/* Q output display */}
            <div className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-300 ${
              dLatchQ === 1 ? 'bg-purple-500/10 border-purple-500' : 'bg-cyber-bg/40 border-slate-800'
            }`}>
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">ค่าที่จัดเก็บอยู่</span>
              <span className={`text-4xl font-black font-mono transition-all duration-300 ${
                dLatchQ === 1 ? 'text-purple-400' : 'text-slate-500'
              }`}>{dLatchQ}</span>
              <span className="text-[10px] font-mono text-slate-500 mt-1">Q (Output)</span>
            </div>

            {/* Mini truth table */}
            <div className="bg-cyber-bg/40 p-3 rounded-xl border border-cyber-border/30">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-2">ตารางความจริง (Truth Table)</span>
              <table className="w-full text-[10px] font-mono">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-800">
                    <th className="text-left pb-1">CLK</th>
                    <th className="text-left pb-1">D</th>
                    <th className="text-left pb-1">Q (ต่อไป)</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300">
                  {[
                    [0, 'X', 'Q (ล็อก)'],
                    [1, 0, '0'],
                    [1, 1, '1'],
                  ].map(([clk, d, q], i) => {
                    const isActive = i === 0 ? dLatchCLK === 0 : (dLatchCLK === 1 && String(dLatchD) === String(d));
                    return (
                      <tr key={i} className={`border-b border-slate-900 transition-all ${
                        isActive ? 'bg-cyber-cyan/10 text-white' : ''
                      }`}>
                        <td className="py-1 pl-1">{String(clk)}</td>
                        <td className="py-1">{String(d)}</td>
                        <td className={`py-1 font-bold ${
                          isActive ? 'text-cyber-cyan' : 'text-slate-400'
                        }`}>{String(q)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Upper Control Grid: The Clock Core */}
      <div className="glass-panel p-5 rounded-2xl border border-cyber-border flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Clock parameters */}
        <div className="flex flex-col gap-3">
          <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
            <Clock className="w-4.5 h-4.5 text-cyber-green animate-pulse" />
            <span>หัวใจหลักของจังหวะเวลา: สัญญาณนาฬิกา (The System Clock)</span>
          </h3>
          
          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={() => setIsAutoTick(!isAutoTick)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold tracking-wider transition-all duration-300 cursor-pointer ${
                isAutoTick 
                  ? 'bg-cyber-pink text-white shadow-neon-pink/20' 
                  : 'bg-cyber-green text-slate-900 shadow-neon-green/20'
              }`}
            >
              {isAutoTick ? (
                <>
                  <Square className="w-4 h-4 fill-white" />
                  <span>หยุดการทำงาน (STOP CLOCK)</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-slate-900" />
                  <span>ปล่อยจังหวะอัตโนมัติ (AUTO TICK)</span>
                </>
              )}
            </button>

            <button
              onClick={handleManualTick}
              disabled={isAutoTick}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all border ${
                isAutoTick 
                  ? 'border-slate-800 text-slate-600 bg-transparent' 
                  : 'border-cyber-cyan/50 text-cyber-cyan hover:bg-cyber-cyan/15 cursor-pointer active:scale-95'
              }`}
            >
              เคาะจังหวะด้วยตนเอง (Manual Tick Edge)
            </button>
            <span className="text-xs font-mono text-slate-400 bg-slate-900/60 px-3 py-2 rounded-xl border border-slate-800/80">
              จังหวะสะสม: <strong className="text-cyber-green">{tickCount}</strong>
            </span>
          </div>
        </div>

        {/* Speed dials and Indicator lamp */}
        <div className="flex items-center gap-6 bg-cyber-bg/40 p-3 rounded-xl border border-cyber-border/40 shrink-0 w-full md:w-auto justify-between">
          <div className="space-y-1 text-xs">
            <span className="text-[10px] text-slate-500 font-mono block">SPEED DIAL (Hz)</span>
            <div className="flex gap-1.5">
              {[0.5, 1, 2, 4].map(speed => (
                <button
                  key={speed}
                  onClick={() => setClockSpeed(speed)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold font-mono cursor-pointer transition-all ${
                    clockSpeed === speed 
                      ? 'bg-cyber-cyan text-slate-900' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {speed}Hz
                </button>
              ))}
            </div>
          </div>

          <div className="w-px h-10 bg-slate-800" />

          {/* Glowing Clock State LED */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[9px] text-slate-500 font-mono uppercase block">Clock Edge</span>
              <span className="text-xs font-bold text-white font-mono">{clockState} (Pulse)</span>
            </div>
            
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-300 ${
              clockState === 'HIGH' 
                ? 'bg-cyber-green/20 border-cyber-green text-cyber-green shadow-neon-green/20 scale-105' 
                : 'bg-cyber-slate/50 border-slate-800 text-slate-600'
            }`}>
              <CircleDot className={`w-5 h-5 ${clockState === 'HIGH' ? 'scale-110' : ''}`} />
            </div>
          </div>
        </div>

      </div>

      {/* Grid: Interactive Sandbox components */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Visual 1-Bit Register Cell Box */}
        <div className={`lg:col-span-${showBlueprint ? '7' : '5'} glass-panel p-5 rounded-2xl border border-cyber-border/60 flex flex-col justify-between relative overflow-hidden transition-all duration-500`}>
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-mono uppercase text-slate-500 tracking-wider">
                1-Bit Register (กล่องความจำจิ๋ว 1 บิต)
              </h3>
              <button
                onClick={() => setShowBlueprint(!showBlueprint)}
                className="text-xs font-semibold cursor-pointer px-3 py-1.5 rounded-lg border border-cyber-cyan/30 bg-cyber-cyan/10 text-cyber-cyan hover:bg-cyber-cyan/20 transition-all duration-300 flex items-center gap-1.5"
              >
                <span>{showBlueprint ? '⚙️ แสดงแบบย่อ' : '🔌 แสดงพิมพ์เขียวเกต'}</span>
              </button>
            </div>

            {showBlueprint ? (
              <div className="flex-grow flex items-center justify-center p-2 relative">
                {renderRegisterBlueprintSVG()}
                
                <TipCard className="absolute bottom-2 left-2 z-10 max-w-[280px]">
                  <span className="text-cyber-cyan font-semibold">คลิกเพื่อโต้ตอบ:</span> กดคลิกวงกลม <span className="text-white font-mono font-bold">IN</span> หรือ <span className="text-white font-mono font-bold">LOAD</span> บนรูปเพื่อสลับสัญญาณได้ทันที!
                </TipCard>
              </div>
            ) : (
              <>
                {/* Controls for 1-bit register */}
                <div className="flex flex-col gap-4 bg-cyber-bg/40 p-4 rounded-xl border border-cyber-border/30 mb-6">
                  
                  {/* Input Value */}
                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="text-slate-400 font-sans block">สัญญาณอินพุตขาเข้า (Input bit)</span>
                      <span className="font-bold text-white font-mono text-sm">IN = {inputBit}</span>
                    </div>
                    <div className="flex rounded-lg overflow-hidden border border-slate-800">
                      <button
                        onClick={() => setInputBit(0)}
                        className={`px-3 py-1 cursor-pointer font-mono font-bold ${
                          inputBit === 0 ? 'bg-cyber-cyan text-slate-900' : 'bg-transparent text-slate-400'
                        }`}
                      >
                        0
                      </button>
                      <button
                        onClick={() => setInputBit(1)}
                        className={`px-3 py-1 cursor-pointer font-mono font-bold ${
                          inputBit === 1 ? 'bg-cyber-cyan text-slate-900' : 'bg-transparent text-slate-400'
                        }`}
                      >
                        1
                      </button>
                    </div>
                  </div>

                  {/* Load Switch */}
                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="text-slate-400 font-sans block">สวิตช์อนุมัติการเขียน (Load switch)</span>
                      <span className="font-bold text-white font-mono text-sm">LOAD = {loadWire}</span>
                    </div>
                    <div className="flex rounded-lg overflow-hidden border border-slate-800">
                      <button
                        onClick={() => setLoadWire(0)}
                        className={`px-3 py-1 cursor-pointer font-mono font-bold ${
                          loadWire === 0 ? 'bg-cyber-pink text-white' : 'bg-transparent text-slate-400'
                        }`}
                      >
                        0 (LOCK)
                      </button>
                      <button
                        onClick={() => setLoadWire(1)}
                        className={`px-3 py-1 cursor-pointer font-mono font-bold ${
                          loadWire === 1 ? 'bg-cyber-green text-slate-900' : 'bg-transparent text-slate-400'
                        }`}
                      >
                        1 (WRITE)
                      </button>
                    </div>
                  </div>

                </div>

                {/* Schematic representation of 1-bit register */}
                <div className="w-full flex items-center justify-between border border-dashed border-slate-800 rounded-xl p-4 bg-cyber-slate/10 relative">
                  
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] text-slate-500 font-mono">SIGNAL IN</span>
                    <span className="text-xl font-bold font-mono text-cyber-cyan">{inputBit}</span>
                  </div>
                  
                  <div className="flex flex-col items-center bg-cyber-bg border border-cyber-border rounded p-2 text-center text-xs w-28">
                    <span className="text-[9px] text-slate-500 font-mono block">D-Flip-Flop (DFF)</span>
                    <div className="text-slate-300 font-mono font-bold mt-1">
                      {loadWire === 1 ? (
                        <span className="text-emerald-400 animate-pulse">Writing {inputBit}</span>
                      ) : (
                        <span className="text-slate-500">Holding...</span>
                      )}
                    </div>
                  </div>

                  <ArrowRight className={`w-5 h-5 text-slate-600 ${justTicked && loadWire === 1 ? 'text-cyber-green scale-110 animate-bounce' : ''}`} />

                  <div className={`flex flex-col items-center justify-center p-2 px-4 rounded border transition-all duration-300 ${
                    justTicked && loadWire === 1 ? 'bg-cyber-green/10 border-cyber-green scale-105 shadow-neon-green/20' : 'bg-cyber-slate/40 border-slate-800'
                  }`}>
                    <span className="text-[9px] text-slate-500 font-mono">STORED BIT</span>
                    <span className="text-xl font-black text-white font-mono">{storedBit}</span>
                  </div>

                </div>
              </>
            )}
          </div>

          <div className="text-xs text-slate-400 mt-4 leading-relaxed font-sans bg-cyber-bg/20 p-3 rounded-lg border border-slate-900">
            {parseMarkdown("📌 **กฎเหล็กเกตหน่วยความจำ:** หากสวิตช์ `LOAD=0` สัญญาณข้างในจะไม่เปลี่ยนเลย ถึงแม้เราเคาะนาฬิกา! แต่ถ้าบิด `LOAD=1` และเคาะจังหวะ `Clock Tick` ค่าเก็บข้อมูลข้างในจะลื่นไหลเปลี่ยนเป็นค่าอินพุตใหม่ทันที!")}
          </div>

        </div>

        {/* RAM8 Grid (Large memory block visualizer) */}
        <div className={`lg:col-span-${showBlueprint ? '5' : '7'} glass-panel p-5 rounded-2xl border border-cyber-border/60 flex flex-col justify-between transition-all duration-500`}>

          <div>
            <h3 className="text-xs font-mono uppercase text-slate-500 tracking-wider mb-4 flex items-center gap-1">
              <Database className="w-4 h-4 text-cyber-purple shrink-0" />
              <span>แผงผังหน่วยความจำหลัก RAM8 (8-Cell Registers Grid)</span>
            </h3>

            {/* Input address and values */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-5 bg-cyber-bg/40 p-3.5 rounded-xl border border-cyber-border/30">
              
              {/* Target Address Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Address: #{targetAddress}</span>
                  <span className="text-cyber-cyan font-bold">{targetAddress.toString(2).padStart(3, '0')}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="7"
                  value={targetAddress}
                  onChange={(e) => setTargetAddress(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyber-cyan"
                />
              </div>

              {/* Data Input Value */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Write Val: {ramInputVal}</span>
                  <span className="text-slate-500">Bin: {to8BitBin(ramInputVal)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="255"
                  value={ramInputVal}
                  onChange={(e) => setRamInputVal(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyber-purple"
                />
              </div>

              {/* Load RAM Wire switch */}
              <div className="flex flex-col gap-1 text-xs">
                <span className="text-slate-400 font-sans block">Load RAM gate</span>
                <button
                  onClick={() => setRamLoadWire(ramLoadWire === 1 ? 0 : 1)}
                  className={`w-full py-1 rounded font-mono font-bold border transition-all cursor-pointer ${
                    ramLoadWire === 1 
                      ? 'bg-cyber-green/10 border-cyber-green text-cyber-green' 
                      : 'bg-transparent border-slate-800 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  LOAD = {ramLoadWire} ({ramLoadWire === 1 ? "WRITE STATE" : "READ ONLY"})
                </button>
              </div>

            </div>

            {/* RAM Grid visual cell rendering */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {ramCells.map((val, addr) => {
                const isTarget = targetAddress === addr;
                const isWriting = isTarget && ramLoadWire === 1;

                return (
                  <div
                    key={addr}
                    onClick={() => setTargetAddress(addr)}
                    className={`p-3 rounded-xl border flex flex-col justify-between font-mono relative transition-all duration-200 cursor-pointer select-none ${
                      isTarget
                        ? isWriting
                          ? 'border-cyber-green bg-cyber-green/5 shadow-sm'
                          : 'border-cyber-cyan bg-cyber-cyan/5 shadow-sm'
                        : 'border-slate-800/80 bg-cyber-bg/30 text-slate-400 hover:border-slate-600 hover:bg-slate-900/60'
                    }`}
                  >
                    {/* Active dynamic indicator node */}
                    {isTarget && (
                      <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${
                        isWriting ? 'bg-cyber-green animate-ping' : 'bg-cyber-cyan animate-pulse'
                      }`} />
                    )}

                    

                    <div>
                      <div className={`text-[9px] font-mono ${ isTarget ? (isWriting ? 'text-cyber-green' : 'text-cyber-cyan') : 'text-slate-500'}`}>REG #{addr}</div>
                      <div className="text-sm font-bold text-slate-500 font-mono">[{addr.toString(2).padStart(3, '0')}]</div>
                    </div>

                    <div className="mt-2.5">
                      <div className={`text-base font-black tracking-tight ${isTarget ? 'text-white' : 'text-slate-300'}`}>
                        {val}
                      </div>
                      <div className="text-[8px] opacity-60 truncate">
                        {to8BitBin(val)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

      </div>

      {/* Thai explanatory pedagogical InfoCard */}
      <InfoCard
        title="Hardware Layer 3 (Sequential Logic & Memory)"
        thaiTitle="จังหวะเวลาแห่งความทรงจำ: ตัวเก็บข้อมูลชั่วคราว"
        metaphor={
          <div className="space-y-2 font-sans">
            <p>
              **Combinational Gate** (บวกเลขหรือเกต Layer 1-2) เปรียบเหมือน **"สายด่วนโทรศัพท์"** ที่มีกระแสเสียงไหลผ่านทันที แต่พอวางสาย ข้อมูลก็สลายหายวับไปทันที!
            </p>
            <p>
              ดังนั้น เพื่อสร้างหน่วยความจำ คอมพิวเตอร์ต้องการ **"สัญญาณนาฬิกา (System Clock)"** ซึ่งเปรียบเสมือน **"จังหวะกลองเชิดสิงโต"** ที่บอกให้สวิตช์ขยับเท้าขยับตัวพร้อมๆ กันอย่างพร้อมเพรียง และต้องการ **"LOAD Switch"** ซึ่งทำหน้าที่เหมือน **"ชัตเตอร์ถ่ายภาพดิจิทัล"**
            </p>
            <p>
              เมื่อกลองเคาะเสียงดังปัง (Clock Rising Edge) ชัตเตอร์ (LOAD) จะเปิดรับสัญญาณข้อมูลเข้ามาเซฟล็อกเก็บไว้ในกล่องทันที หลังจากเคาะจบลงกระแสไฟฟ้าก็ล็อกปิดสนิทจนกว่าจังหวะถัดไปจะดังขึ้น!
            </p>
          </div>
        }
        deepDive={
          <div className="space-y-2 font-sans">
            <p>
              องค์ประกอบย่อยที่ทำหน้าที่เซฟข้อมูล เรียกว่า **D-Flip-Flop (DFF)** ซึ่งสร้างขึ้นมาจากประตูสลักลื่นไฟฟ้า (Feedback loops of NAND gates). ข้อมูลจะถูกถ่ายโอนจากอินพุตสู่เอาต์พุตก็ต่อเมื่อสัญญาณ Clock สวิงตัวขึ้นสูง (Rising edge trigger) 
            </p>
            <p className="text-xs text-slate-400">
              * ความรู้เพิ่มเติม: โครงสร้าง RAM8 ในสถาปัตยกรรม Hack สร้างขึ้นจากการดึงสาย Register 16-bit ทั้งหมด 8 ตัวมารวมแผงกัน โดยใช้ตัวเลือกสัญญาณแชนแนลขนาดใหญ่ (DMux8Way) ในการถอดรหัสบิตตำแหน่ง address 3 บิตเพื่อเปิดสัญญาณ LOAD บันทึกข้อมูลแยกตามเป้าหมาย
            </p>
          </div>
        }
      />
    </div>
  );
};
