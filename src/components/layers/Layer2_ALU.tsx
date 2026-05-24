import React, { useState } from 'react';
import { InfoCard } from '../InfoCard';
import { TipCard } from '../TipCard';
import { Check } from 'lucide-react';

interface PresetOp {
  label: string;
  formula: string;
  flags: { zx: number; nx: number; zy: number; ny: number; f: number; no: number };
}

export const Layer2_ALU: React.FC = () => {
  const [valX, setValX] = useState<number>(12);
  const [valY, setValY] = useState<number>(5);

  // 6 Control bits
  const [zx, setZx] = useState<boolean>(false);
  const [nx, setNx] = useState<boolean>(false);
  const [zy, setZy] = useState<boolean>(false);
  const [ny, setNy] = useState<boolean>(false);
  const [f, setF] = useState<boolean>(true); // 1 = Add, 0 = And
  const [no, setNo] = useState<boolean>(false);

  // State to toggle detailed logic gate-level blueprint
  const [showBlueprint, setShowBlueprint] = useState<boolean>(false);

  // Standard ALU preset operations
  const presets: PresetOp[] = [
    { label: "ผลรวม X + Y", formula: "x + y", flags: { zx: 0, nx: 0, zy: 0, ny: 0, f: 1, no: 0 } },
    { label: "ผลต่าง X - Y", formula: "x - y", flags: { zx: 0, nx: 1, zy: 0, ny: 0, f: 1, no: 1 } },
    { label: "ลบ Y - X", formula: "y - x", flags: { zx: 0, nx: 0, zy: 0, ny: 1, f: 1, no: 1 } },
    { label: "สลับกระแส X & Y (AND)", formula: "x & y", flags: { zx: 0, nx: 0, zy: 0, ny: 0, f: 0, no: 0 } },
    { label: "ค่าคงที่ 0", formula: "0", flags: { zx: 1, nx: 0, zy: 1, ny: 0, f: 1, no: 0 } },
    { label: "ค่าคงที่ 1", formula: "1", flags: { zx: 1, nx: 1, zy: 1, ny: 1, f: 1, no: 1 } },
    { label: "ค่าคงที่ -1", formula: "-1", flags: { zx: 1, nx: 1, zy: 1, ny: 0, f: 1, no: 0 } },
    { label: "เพิ่มค่า X ทีละหนึ่ง (X+1)", formula: "x + 1", flags: { zx: 0, nx: 1, zy: 1, ny: 1, f: 1, no: 1 } },
    { label: "ลดค่า Y ทีละหนึ่ง (Y-1)", formula: "y - 1", flags: { zx: 1, nx: 1, zy: 0, ny: 1, f: 1, no: 0 } },
  ];

  const applyPreset = (preset: PresetOp) => {
    setZx(preset.flags.zx === 1);
    setNx(preset.flags.nx === 1);
    setZy(preset.flags.zy === 1);
    setNy(preset.flags.ny === 1);
    setF(preset.flags.f === 1);
    setNo(preset.flags.no === 1);
  };

  // Helper: converts number to 8-bit binary string
  const to8BitBin = (num: number): string => {
    const val = num < 0 ? (256 + num) & 255 : num & 255;
    return val.toString(2).padStart(8, '0');
  };

  // Step-by-step ALU emulation (simplified 8-bit simulation for clean display)
  const processInputs = () => {
    // Step 1: Input variables
    let x = valX;
    let y = valY;

    // Step 2: zx (Zero X)
    const x1 = zx ? 0 : x;

    // Step 3: nx (Negate X / bitwise NOT)
    const x2 = nx ? (~x1) & 255 : x1;

    // Step 4: zy (Zero Y)
    const y1 = zy ? 0 : y;

    // Step 5: ny (Negate Y)
    const y2 = ny ? (~y1) & 255 : y1;

    // Step 6: f (Function: 1 = Add, 0 = bitwise AND)
    let fOut = 0;
    if (f) {
      fOut = (x2 + y2) & 255;
    } else {
      fOut = (x2 & y2) & 255;
    }

    // Step 7: no (Negate Output)
    const finalOutRaw = no ? (~fOut) & 255 : fOut;

    const finalOut = finalOutRaw >= 128 ? finalOutRaw - 256 : finalOutRaw;

    // Output status flags
    const zr = finalOut === 0 ? 1 : 0;
    const ng = finalOut < 0 ? 1 : 0;

    return {
      x1, x2, y1, y2, fOut, finalOut, zr, ng
    };
  };

  const results = processInputs();

  // Helper to render gate-level blueprint SVG
  const renderAluBlueprintSVG = () => {
    // Intermediate wire active states based on actual switches
    const activeX1 = !zx;
    const activeX0 = zx;
    const activeNx0 = !nx;
    const activeNx1 = nx;
    const activeY1 = !zy;
    const activeY0 = zy;
    const activeNy0 = !ny;
    const activeNy1 = ny;
    const activeF0 = !f;
    const activeF1 = f;
    const activeNo0 = !no;
    const activeNo1 = no;

    // Helper to render wire
    const drawWire = (d: string, isActive: boolean, type: 'x' | 'y' | 'out') => {
      let color = '#334155'; // slate-700
      let opacity = 0.45;
      let className = 'animate-signal'; // All wires show the signal flow animation

      if (isActive) {
        opacity = 1;
        if (type === 'x') color = '#06b6d4'; // Cyber Cyan
        else if (type === 'y') color = '#a855f7'; // Cyber Purple
        else color = '#ec4899'; // Cyber Pink
      }

      return (
        <g>
          {/* Background PCB Trace */}
          <path
            d={d}
            fill="none"
            stroke="#0f1726"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.6}
          />
          {/* Dynamic Active Signal Core */}
          <path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={isActive ? 3 : 2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={opacity}
            className={className}
            style={isActive ? { filter: 'url(#neon-glow)' } : undefined}
          />
        </g>
      );
    };

    const renderBlueprintVia = (cx: number, cy: number, activeColor = "#334155") => {
      return (
        <g>
          <circle cx={cx} cy={cy} r="4.5" fill="#090a12" stroke={activeColor} strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r="1.5" fill={activeColor} />
        </g>
      );
    };

    const renderAluMuxBlock = (
      cx: number,
      cy: number,
      controlVal: boolean,
      type: 'x' | 'y' | 'out',
      onClick: () => void
    ) => {
      let strokeColor = '#1e293b';
      let fillColor = 'rgba(15, 23, 42, 0.8)';
      let activeColor = '#475569';

      if (type === 'x') {
        strokeColor = '#06b6d4';
        fillColor = 'rgba(6, 182, 212, 0.15)';
        activeColor = '#06b6d4';
      } else if (type === 'y') {
        strokeColor = '#a855f7';
        fillColor = 'rgba(168, 85, 247, 0.15)';
        activeColor = '#a855f7';
      } else {
        strokeColor = '#ec4899';
        fillColor = 'rgba(236, 72, 153, 0.15)';
        activeColor = '#ec4899';
      }

      return (
        <g transform={`translate(${cx}, ${cy})`} className="cursor-pointer select-none group" onClick={onClick}>
          {/* Trapezoid Mux Body */}
          <polygon
            points="-24,-15 24,-15 16,15 -16,15"
            style={{
              stroke: strokeColor,
              fill: fillColor,
              filter: 'url(#neon-glow)',
              transition: 'all 0.3s ease'
            }}
            strokeWidth="1.5"
          />
          {/* Mux label */}
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fill="#fff"
            fontSize="8.5"
            fontWeight="black"
            fontFamily="monospace"
          >
            MUX
          </text>

          {/* Dynamic Switch Blade Indicator Inside Mux */}
          {controlVal ? (
            <line x1="12" y1="-10" x2="0" y2="10" stroke={activeColor} strokeWidth="2" strokeLinecap="round" />
          ) : (
            <line x1="-12" y1="-10" x2="0" y2="10" stroke={activeColor} strokeWidth="2" strokeLinecap="round" />
          )}
        </g>
      );
    };

    const renderAluGateBox = (
      cx: number,
      cy: number,
      type: 'AND' | 'ADD' | 'NOT',
      colorType: 'x' | 'y' | 'out',
      isActive: boolean
    ) => {
      let strokeColor = '#1e293b';
      let fillColor = 'rgba(15, 23, 42, 0.8)';
      let activeColor = '#475569';

      if (isActive) {
        if (colorType === 'x') {
          strokeColor = '#06b6d4';
          fillColor = 'rgba(6, 182, 212, 0.1)';
          activeColor = '#06b6d4';
        } else if (colorType === 'y') {
          strokeColor = '#a855f7';
          fillColor = 'rgba(168, 85, 247, 0.1)';
          activeColor = '#a855f7';
        } else {
          strokeColor = '#ec4899';
          fillColor = 'rgba(236, 72, 153, 0.1)';
          activeColor = '#ec4899';
        }
      }

      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <rect
            x="-26"
            y="-18"
            width="52"
            height="36"
            rx="5"
            style={{
              stroke: strokeColor,
              fill: fillColor,
              filter: isActive ? 'url(#neon-glow)' : undefined,
              transition: 'all 0.3s ease'
            }}
            strokeWidth="1.5"
          />
          <g transform="translate(0, -5) scale(0.55)">
            {type === 'AND' && (
              <path d="M -20 -15 L 0 -15 A 15 15 0 0 1 0 15 L -20 15 Z" fill="none" stroke={activeColor} strokeWidth="2.5" strokeLinejoin="round" />
            )}
            {type === 'ADD' && (
              <path d="M -12 0 L 12 0 M 0 -12 L 0 12" fill="none" stroke={activeColor} strokeWidth="3" strokeLinecap="round" />
            )}
            {type === 'NOT' && (
              <g stroke={activeColor}>
                <polygon points="-12,-10 8,0 -12,12" fill="none" strokeWidth="2.5" strokeLinejoin="round" />
                <circle cx="12" cy="0" r="2.5" fill="#090a12" strokeWidth="2.5" />
              </g>
            )}
          </g>
          <text
            x="0"
            y="11"
            textAnchor="middle"
            fill={activeColor}
            fontSize="8"
            fontWeight="bold"
            fontFamily="monospace"
          >
            {type === 'AND' ? 'AND8' : type === 'ADD' ? 'ADD8' : 'NOT'}
          </text>
        </g>
      );
    };

    // Helper to render value badge
    const renderBadge = (cx: number, cy: number, value: number) => {
      const binStr = to8BitBin(value);
      return (
        <g className="transition-all duration-300 hover:scale-105 cursor-pointer">
          <rect
            x={cx - 30}
            y={cy - 11}
            width={60}
            height={22}
            rx={5}
            fill="#070a13"
            stroke="#1e293b"
            strokeWidth="1"
          />
          <text
            x={cx}
            y={cy - 1}
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="8.5"
            fontWeight="bold"
            fontFamily="monospace"
          >
            {value}
          </text>
          <text
            x={cx}
            y={cy + 7}
            textAnchor="middle"
            fill="#475569"
            fontSize="7"
            fontFamily="monospace"
          >
            {binStr}
          </text>
        </g>
      );
    };

    // Calculate intermediate values
    const val_not_x1 = (~results.x1) & 255;
    const val_not_y1 = (~results.y1) & 255;
    const val_andOut = (results.x2 & results.y2) & 255;
    const val_addOut = (results.x2 + results.y2) & 255;
    const val_not_fOut = (~results.fOut) & 255;

    return (
      <svg
        viewBox="0 0 600 600"
        width="100%"
        height="100%"
        className="max-h-[500px]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <style>{`
          @keyframes signalFlow {
            to {
              stroke-dashoffset: -20;
            }
          }
          .animate-signal {
            stroke-dasharray: 6 4;
            animation: signalFlow 1.5s linear infinite;
          }
        `}</style>

        {/* Grid Background */}
        <g opacity="0.03">
          {Array.from({ length: 30 }).map((_, i) => (
            <line key={`h-${i}`} x1="0" y1={i * 20} x2="600" y2={i * 20} stroke="#cbd5e1" strokeWidth="1" />
          ))}
          {Array.from({ length: 30 }).map((_, i) => (
            <line key={`v-${i}`} x1={i * 20} y1="0" x2={i * 20} y2="600" stroke="#cbd5e1" strokeWidth="1" />
          ))}
        </g>

        {/* ==================== X STREAM PATHS ==================== */}
        {/* X Input -> zx Mux top input */}
        {drawWire("M 140 37 L 140 90", activeX1, 'x')}
        {/* Constant 0 -> zx Mux right input */}
        {drawWire("M 185 105 L 164 105", activeX0, 'x')}
        {/* zx Mux Output -> Split point */}
        {drawWire("M 140 120 L 140 150", true, 'x')}
        {/* Split point -> nx Mux top input */}
        {drawWire("M 140 150 L 140 220", activeNx0, 'x')}
        {/* Split point -> NOT x1 Input */}
        {drawWire("M 140 150 L 200 150 L 200 152", activeNx1, 'x')}
        {/* NOT x1 Output -> nx Mux right input */}
        {drawWire("M 200 188 L 200 235 L 164 235", activeNx1, 'x')}
        {/* nx Mux Output -> Split point */}
        {drawWire("M 140 250 L 140 275", true, 'x')}
        {/* Split point -> AND Input A */}
        {drawWire("M 140 275 L 194 275 L 194 315", activeF0, 'x')}
        {/* Split point -> ADDER Input A */}
        {drawWire("M 140 275 L 140 290 L 354 290 L 354 315", activeF1, 'x')}

        {/* ==================== Y STREAM PATHS ==================== */}
        {/* Y Input -> zy Mux top input */}
        {drawWire("M 460 37 L 460 90", activeY1, 'y')}
        {/* Constant 0 -> zy Mux left input */}
        {drawWire("M 415 105 L 436 105", activeY0, 'y')}
        {/* zy Mux Output -> Split point */}
        {drawWire("M 460 120 L 460 150", true, 'y')}
        {/* Split point -> ny Mux top input */}
        {drawWire("M 460 150 L 460 220", activeNy0, 'y')}
        {/* Split point -> NOT y1 Input */}
        {drawWire("M 460 150 L 400 150 L 400 152", activeNy1, 'y')}
        {/* NOT y1 Output -> ny Mux left input */}
        {drawWire("M 400 188 L 400 235 L 436 235", activeNy1, 'y')}
        {/* ny Mux Output -> Split point */}
        {drawWire("M 460 250 L 460 275", true, 'y')}
        {/* Split point -> AND Input B */}
        {drawWire("M 460 275 L 246 275 L 246 315", activeF0, 'y')}
        {/* Split point -> ADDER Input B */}
        {drawWire("M 460 275 L 406 275 L 406 315", activeF1, 'y')}

        {/* ==================== CORE COMPUTATION & OUTPUT PATHS ==================== */}
        {/* AND Output -> f Mux left input */}
        {drawWire("M 220 333 L 220 360 L 276 360 L 276 380", activeF0, 'out')}
        {/* ADDER Output -> f Mux right input */}
        {drawWire("M 380 333 L 380 360 L 324 360 L 324 380", activeF1, 'out')}
        {/* f Mux Output -> Split point */}
        {drawWire("M 300 395 L 300 425", true, 'out')}
        {/* fOut Split -> no Mux top input */}
        {drawWire("M 300 425 L 300 485", activeNo0, 'out')}
        {/* fOut Split -> NOT fOut Input */}
        {drawWire("M 300 425 L 360 425 L 360 422", activeNo1, 'out')}
        {/* NOT fOut Output -> no Mux right input */}
        {drawWire("M 360 458 L 360 500 L 324 500", activeNo1, 'out')}
        {/* no Mux Output -> Output Split */}
        {drawWire("M 300 515 L 300 535", true, 'out')}
        {/* Output Split -> Final Output Node */}
        {drawWire("M 300 535 L 300 548", true, 'out')}
        {/* Output Split -> ZR Zero Check */}
        {drawWire("M 300 535 L 420 535 L 420 550", true, 'out')}
        {/* Output Split -> NG Negative Check */}
        {drawWire("M 300 535 L 180 535 L 180 550", true, 'out')}

        {/* ==================== JUNCTION NODES (VIAS) ==================== */}
        {renderBlueprintVia(140, 150, activeX1 ? "#06b6d4" : "#475569")}
        {renderBlueprintVia(460, 150, activeY1 ? "#a855f7" : "#475569")}
        {renderBlueprintVia(140, 275, "#06b6d4")}
        {renderBlueprintVia(460, 275, "#a855f7")}
        {renderBlueprintVia(300, 425, "#ec4899")}
        {renderBlueprintVia(300, 535, "#ec4899")}

        {/* ==================== GATES & COMPONENT BOXES ==================== */}

        {/* --- X Stream Components --- */}
        {/* INPUT X */}
        <g transform="translate(140, 25)">
          <rect x="-30" y="-15" width="60" height="24" rx="4" fill="#0f172a" stroke="#06b6d4" strokeWidth="1.5" />
          <text x="0" y="-1" textAnchor="middle" fill="#06b6d4" fontSize="10" fontWeight="bold" fontFamily="monospace">INPUT X</text>
          <text x="0" y="7" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontWeight="bold" fontFamily="monospace">{valX}</text>
        </g>

        {/* MUX zx */}
        {renderAluMuxBlock(140, 105, zx, 'x', () => setZx(!zx))}
        <text x="195" y="109" fill="#64748b" fontSize="9" fontWeight="bold" fontFamily="monospace" textAnchor="middle">0</text>
        {/* Floating zx label */}
        <g className="cursor-pointer select-none group" onClick={() => setZx(!zx)}>
          <text x="105" y="108" fill="#64748b" className="transition-all duration-200 group-hover:fill-slate-300" fontSize="8.5" fontWeight="bold" fontFamily="monospace" textAnchor="end">
            zx = {zx ? '1' : '0'}
          </text>
        </g>

        {/* NOT x1 */}
        {renderAluGateBox(200, 170, 'NOT', 'x', activeNx1)}

        {/* MUX nx */}
        {renderAluMuxBlock(140, 235, nx, 'x', () => setNx(!nx))}
        {/* Floating nx label */}
        <g className="cursor-pointer select-none group" onClick={() => setNx(!nx)}>
          <text x="105" y="238" fill="#64748b" className="transition-all duration-200 group-hover:fill-slate-300" fontSize="8.5" fontWeight="bold" fontFamily="monospace" textAnchor="end">
            nx = {nx ? '1' : '0'}
          </text>
        </g>


        {/* --- Y Stream Components --- */}
        {/* INPUT Y */}
        <g transform="translate(460, 25)">
          <rect x="-30" y="-15" width="60" height="24" rx="4" fill="#0f172a" stroke="#a855f7" strokeWidth="1.5" />
          <text x="0" y="-1" textAnchor="middle" fill="#a855f7" fontSize="10" fontWeight="bold" fontFamily="monospace">INPUT Y</text>
          <text x="0" y="7" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontWeight="bold" fontFamily="monospace">{valY}</text>
        </g>

        {/* MUX zy */}
        {renderAluMuxBlock(460, 105, zy, 'y', () => setZy(!zy))}
        <text x="405" y="109" fill="#64748b" fontSize="9" fontWeight="bold" fontFamily="monospace" textAnchor="middle">0</text>
        {/* Floating zy label */}
        <g className="cursor-pointer select-none group" onClick={() => setZy(!zy)}>
          <text x="495" y="108" fill="#64748b" className="transition-all duration-200 group-hover:fill-slate-300" fontSize="8.5" fontWeight="bold" fontFamily="monospace" textAnchor="start">
            zy = {zy ? '1' : '0'}
          </text>
        </g>

        {/* NOT y1 */}
        {renderAluGateBox(400, 170, 'NOT', 'y', activeNy1)}

        {/* MUX ny */}
        {renderAluMuxBlock(460, 235, ny, 'y', () => setNy(!ny))}
        {/* Floating ny label */}
        <g className="cursor-pointer select-none group" onClick={() => setNy(!ny)}>
          <text x="495" y="238" fill="#64748b" className="transition-all duration-200 group-hover:fill-slate-300" fontSize="8.5" fontWeight="bold" fontFamily="monospace" textAnchor="start">
            ny = {ny ? '1' : '0'}
          </text>
        </g>


        {/* --- Computation Core Components --- */}
        {/* AND Gate */}
        {renderAluGateBox(220, 315, 'AND', 'out', activeF0)}

        {/* ADDER Gate */}
        {renderAluGateBox(380, 315, 'ADD', 'out', activeF1)}

        {/* MUX f */}
        {renderAluMuxBlock(300, 380, f, 'out', () => setF(!f))}
        {/* Floating f label */}
        <g className="cursor-pointer select-none group" onClick={() => setF(!f)}>
          <text x="265" y="383" fill="#64748b" className="transition-all duration-200 group-hover:fill-slate-300" fontSize="8.5" fontWeight="bold" fontFamily="monospace" textAnchor="end">
            f = {f ? '1 (Add)' : '0 (And)'}
          </text>
        </g>


        {/* --- Output components --- */}
        {/* NOT fOut */}
        {renderAluGateBox(360, 440, 'NOT', 'out', activeNo1)}

        {/* MUX no */}
        {renderAluMuxBlock(300, 500, no, 'out', () => setNo(!no))}
        {/* Floating no label */}
        <g className="cursor-pointer select-none group" onClick={() => setNo(!no)}>
          <text x="265" y="503" fill="#64748b" className="transition-all duration-200 group-hover:fill-slate-300" fontSize="8.5" fontWeight="bold" fontFamily="monospace" textAnchor="end">
            no = {no ? '1' : '0'}
          </text>
        </g>


        {/* --- Status & Output Nodes --- */}
        {/* ZR block (Zero detector) */}
        <g transform="translate(420, 560)">
          <rect x="-26" y="-10" width="52" height="20" rx="3" fill="#0f172a" stroke={results.zr === 1 ? "#10b981" : "#475569"} strokeWidth="1.5" />
          <text x="0" y="0" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold" fontFamily="monospace">Zero Check</text>
          <text x="0" y="8" textAnchor="middle" fill={results.zr === 1 ? "#10b981" : "#64748b"} fontSize="7" fontFamily="monospace">zr={results.zr}</text>
        </g>

        {/* NG block (Negativity Check) */}
        <g transform="translate(180, 560)">
          <rect x="-26" y="-10" width="52" height="20" rx="3" fill="#0f172a" stroke={results.ng === 1 ? "#ec4899" : "#475569"} strokeWidth="1.5" />
          <text x="0" y="0" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold" fontFamily="monospace">MSB Check</text>
          <text x="0" y="8" textAnchor="middle" fill={results.ng === 1 ? "#ec4899" : "#64748b"} fontSize="7" fontFamily="monospace">ng={results.ng}</text>
        </g>

        {/* FINAL OUT */}
        <g transform="translate(300, 560)">
          <rect x="-35" y="-12" width="70" height="24" rx="4" fill="#0f172a" stroke="#ec4899" strokeWidth="1.5" />
          <text x="0" y="-1" textAnchor="middle" fill="#ec4899" fontSize="9" fontWeight="bold" fontFamily="monospace">FINAL OUT</text>
          <text x="0" y="7" textAnchor="middle" fill="#e2e8f0" fontSize="8" fontWeight="bold" fontFamily="monospace">{results.finalOut}</text>
        </g>


        {/* ==================== VALUE BADGES OVER WIRING ==================== */}
        {renderBadge(140, 55, valX)}

        {/* X Stream variables */}
        <text x="90" y="136" fill="#64748b" fontSize="7.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">x1</text>
        {renderBadge(90, 150, results.x1)}

        <text x="255" y="136" fill="#64748b" fontSize="7.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">!x1</text>
        {renderBadge(255, 150, val_not_x1)}

        <text x="90" y="261" fill="#64748b" fontSize="7.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">x2</text>
        {renderBadge(90, 275, results.x2)}

        {/* Y Stream variables */}
        {renderBadge(460, 55, valY)}

        <text x="510" y="136" fill="#64748b" fontSize="7.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">y1</text>
        {renderBadge(510, 150, results.y1)}

        <text x="345" y="136" fill="#64748b" fontSize="7.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">!y1</text>
        {renderBadge(345, 150, val_not_y1)}

        <text x="510" y="261" fill="#64748b" fontSize="7.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">y2</text>
        {renderBadge(510, 275, results.y2)}

        {/* Core & Output variables */}
        <text x="210" y="351" fill="#64748b" fontSize="7.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">x & y</text>
        {renderBadge(210, 365, val_andOut)}

        <text x="390" y="351" fill="#64748b" fontSize="7.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">x + y</text>
        {renderBadge(390, 365, val_addOut)}

        <text x="250" y="411" fill="#64748b" fontSize="7.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">fOut</text>
        {renderBadge(250, 425, results.fOut)}

        <text x="410" y="411" fill="#64748b" fontSize="7.5" fontWeight="bold" fontFamily="monospace" textAnchor="middle">!fOut</text>
        {renderBadge(410, 425, val_not_fOut)}

        {renderBadge(300, 580, results.finalOut)}
      </svg>
    );
  };

  return (
    <div className="flex flex-col gap-6">

      {/* presets selector panel */}
      <div className="glass-panel p-4 rounded-2xl border border-cyber-border">
        <h4 className="text-xs font-mono uppercase text-slate-400 tracking-wider mb-3">
          โหมดคำนวณสำเร็จรูป (ALU Formula Presets)
        </h4>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset, index) => {
            const isMatch =
              zx === (preset.flags.zx === 1) &&
              nx === (preset.flags.nx === 1) &&
              zy === (preset.flags.zy === 1) &&
              ny === (preset.flags.ny === 1) &&
              f === (preset.flags.f === 1) &&
              no === (preset.flags.no === 1);

            return (
              <button
                key={index}
                onClick={() => applyPreset(preset)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all duration-300 ${isMatch
                    ? 'bg-cyber-purple text-white shadow-neon-purple/20'
                    : 'bg-cyber-bg/60 text-slate-400 hover:text-slate-200 hover:bg-cyber-slate/30'
                  }`}
              >
                {isMatch && <Check className="w-3.5 h-3.5 text-cyber-cyan" />}
                <span>{preset.label}</span>
                <span className="text-[10px] font-mono opacity-60">({preset.formula})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid containing Interactive sliders and ALU schema */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

        {/* Sliders and Toggles Card (Input panel) */}
        <div className={`lg:col-span-${showBlueprint ? '4' : '5'} glass-panel p-5 rounded-2xl border border-cyber-border/60 flex flex-col gap-5 justify-between transition-all duration-500`}>
          <div>
            <h3 className="text-xs font-mono uppercase text-slate-500 tracking-wider mb-4">
              ช่องใส่ข้อมูลและสวิตช์บิตตัวแปร (Variables & Control Switch)
            </h3>

            {/* Inputs sliders */}
            <div className="flex flex-col gap-4 mb-6">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-white font-mono">INPUT X: {valX}</span>
                  <span className="text-slate-400 font-mono">Bin: {to8BitBin(valX)}</span>
                </div>
                <input
                  type="range"
                  min="-128"
                  max="127"
                  value={valX}
                  onChange={(e) => setValX(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyber-cyan"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-white font-mono">INPUT Y: {valY}</span>
                  <span className="text-slate-400 font-mono">Bin: {to8BitBin(valY)}</span>
                </div>
                <input
                  type="range"
                  min="-128"
                  max="127"
                  value={valY}
                  onChange={(e) => setValY(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyber-cyan"
                />
              </div>
            </div>

            {/* 6 control flag toggles */}
            <div className="flex flex-col gap-2 bg-cyber-bg/40 p-3 rounded-xl border border-cyber-border/30">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">สวิตช์ควบคุม (6 Control Bits)</span>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* zx */}
                <button
                  onClick={() => setZx(!zx)}
                  className={`flex flex-col items-center justify-between p-2 rounded-lg border transition-all cursor-pointer ${zx ? 'bg-cyber-cyan/10 border-cyber-cyan text-white' : 'bg-transparent border-slate-800 text-slate-400'
                    }`}
                >
                  <span className="font-mono font-bold">zx = {zx ? "1" : "0"}</span>
                  <span className="text-[9px] font-sans opacity-70">เซต X เป็น 0</span>
                </button>
                {/* nx */}
                <button
                  onClick={() => setNx(!nx)}
                  className={`flex items-center flex-col justify-between p-2 rounded-lg border transition-all cursor-pointer ${nx ? 'bg-cyber-cyan/10 border-cyber-cyan text-white' : 'bg-transparent border-slate-800 text-slate-400'
                    }`}
                >
                  <span className="font-mono font-bold">nx = {nx ? "1" : "0"}</span>
                  <span className="text-[9px] font-sans opacity-70">กลับบิต X</span>
                </button>
                {/* zy */}
                <button
                  onClick={() => setZy(!zy)}
                  className={`flex items-center flex-col justify-between p-2 rounded-lg border transition-all cursor-pointer ${zy ? 'bg-cyber-cyan/10 border-cyber-cyan text-white' : 'bg-transparent border-slate-800 text-slate-400'
                    }`}
                >
                  <span className="font-mono font-bold">zy = {zy ? "1" : "0"}</span>
                  <span className="text-[9px] font-sans opacity-70">เซต Y เป็น 0</span>
                </button>
                {/* ny */}
                <button
                  onClick={() => setNy(!ny)}
                  className={`flex items-center flex-col justify-between p-2 rounded-lg border transition-all cursor-pointer ${ny ? 'bg-cyber-cyan/10 border-cyber-cyan text-white' : 'bg-transparent border-slate-800 text-slate-400'
                    }`}
                >
                  <span className="font-mono font-bold">ny = {ny ? "1" : "0"}</span>
                  <span className="text-[9px] font-sans opacity-70">กลับบิต Y</span>
                </button>
                {/* f */}
                <button
                  onClick={() => setF(!f)}
                  className={`flex items-center justify-between p-2 rounded-lg border col-span-2 transition-all cursor-pointer ${f ? 'bg-cyber-purple/10 border-cyber-purple text-white' : 'bg-cyber-cyan/10 border-cyber-cyan text-white'
                    }`}
                >
                  <span className="font-mono font-bold">f = {f ? "1 (Add)" : "0 (And)"}</span>
                  <span className="text-[9px] font-sans opacity-70">
                    {f ? "ฟังก์ชัน: บวกเลขคณิต (+)" : "ฟังก์ชัน: เชื่อมสัญญาณตรรกะ (&)"}
                  </span>
                </button>
                {/* no */}
                <button
                  onClick={() => setNo(!no)}
                  className={`flex items-center justify-between p-2 rounded-lg border col-span-2 transition-all cursor-pointer ${no ? 'bg-cyber-pink/10 border-cyber-pink text-white' : 'bg-transparent border-slate-800 text-slate-400'
                    }`}
                >
                  <span className="font-mono font-bold">no = {no ? "1" : "0"}</span>
                  <span className="text-[9px] font-sans opacity-70">กลับบิตบูลีนผลลัพธ์สุดท้าย</span>
                </button>
              </div>
            </div>
          </div>

          {/* Outputs status codes */}
          <div className="flex gap-3 mt-4">
            <div className={`flex-1 p-3 rounded-xl border font-mono text-center transition-all duration-300 ${results.zr === 1
                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold'
                : 'bg-cyber-slate/30 border-slate-800 text-slate-500'
              }`}>
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Zero (zr)</div>
              <div className="text-lg font-black">{results.zr}</div>
            </div>
            <div className={`flex-1 p-3 rounded-xl border font-mono text-center transition-all duration-300 ${results.ng === 1
                ? 'bg-cyber-pink/10 border-cyber-pink text-cyber-pink font-bold'
                : 'bg-cyber-slate/30 border-slate-800 text-slate-500'
              }`}>
              <div className="text-[9px] uppercase tracking-wider text-slate-400">Negative (ng)</div>
              <div className="text-lg font-black">{results.ng}</div>
            </div>
          </div>
        </div>

        {/* Dynamic Schema Visual Board */}
        <div className={`lg:col-span-${showBlueprint ? '8' : '7'} glass-panel p-5 rounded-2xl border border-cyber-border/60 flex flex-col justify-between relative overflow-hidden transition-all duration-500`}>

          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-mono uppercase text-slate-500 tracking-wider">
              {showBlueprint ? 'ผังวงจรเกตลอจิกภายใน (Gate-Level ALU Hardware Blueprint)' : 'แผนภาพชิปสถาปัตยกรรมภายใน (ALU Logic Schematic)'}
            </h3>
            <button
              onClick={() => setShowBlueprint(!showBlueprint)}
              className="text-xs font-semibold cursor-pointer px-3 py-1.5 rounded-lg border border-cyber-cyan/30 bg-cyber-cyan/10 text-cyber-cyan hover:bg-cyber-cyan/20 transition-all duration-300 flex items-center gap-1.5"
            >
              <span>{showBlueprint ? '⚙️ แสดงแผนภาพสตรีม' : '🔌 แสดงพิมพ์เขียวเกต'}</span>
            </button>
          </div>

          {showBlueprint ? (
            <div className="flex-1 flex items-center justify-center p-2 relative">
              {renderAluBlueprintSVG()}

              <TipCard className="absolute bottom-2 left-2 z-10 max-w-xs">
                <span className="text-cyber-cyan font-semibold">Tip สำหรับน้องๆ:</span> กดคลิกเลือกที่บล็อก <span className="text-white font-mono font-bold">Mux</span> แต่ละตัวบนวงจรเพื่อสลับสวิตช์ bit ควบคุมได้ทันทีในรูปเลย! สัญญาณไฟสีจะเคลื่อนที่บอกทิศทางกระแสไฟจริงๆ ⚡
              </TipCard>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-6 gap-6">

              {/* Input Layer */}
              <div className="flex justify-between w-full max-w-sm px-4">
                <div className="text-center">
                  <div className="text-[10px] text-slate-500 font-mono">INPUT X</div>
                  <div className="text-lg font-bold font-mono text-cyber-cyan">{valX}</div>
                  <div className="text-[9px] font-mono text-slate-400 mt-0.5">{to8BitBin(valX)}</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] text-slate-500 font-mono">INPUT Y</div>
                  <div className="text-lg font-bold font-mono text-cyber-cyan">{valY}</div>
                  <div className="text-[9px] font-mono text-slate-400 mt-0.5">{to8BitBin(valY)}</div>
                </div>
              </div>

              {/* Downward flow of processing signals */}
              <div className="flex items-stretch justify-between w-full max-w-md gap-4">

                {/* X Processing Stream */}
                <div className="flex-1 flex flex-col gap-2.5 items-center">
                  {/* zx element */}
                  <div className={`w-full p-2 rounded-lg border text-center transition-all ${zx ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan scale-95 shadow-sm' : 'bg-cyber-bg/40 border-slate-800 text-slate-500'
                    }`}>
                    <div className="text-[9px] font-mono">zx processing</div>
                    <div className="text-xs font-bold font-mono">{results.x1}</div>
                  </div>
                  {/* nx element */}
                  <div className={`w-full p-2 rounded-lg border text-center transition-all ${nx ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan scale-95 shadow-sm' : 'bg-cyber-bg/40 border-slate-800 text-slate-500'
                    }`}>
                    <div className="text-[9px] font-mono">nx processing</div>
                    <div className="text-xs font-bold font-mono">{results.x2}</div>
                    <div className="text-[8px] font-mono opacity-80 mt-0.5">{to8BitBin(results.x2)}</div>
                  </div>
                </div>

                {/* Y Processing Stream */}
                <div className="flex-1 flex flex-col gap-2.5 items-center">
                  {/* zy element */}
                  <div className={`w-full p-2 rounded-lg border text-center transition-all ${zy ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan scale-95 shadow-sm' : 'bg-cyber-bg/40 border-slate-800 text-slate-500'
                    }`}>
                    <div className="text-[9px] font-mono">zy processing</div>
                    <div className="text-xs font-bold font-mono">{results.y1}</div>
                  </div>
                  {/* ny element */}
                  <div className={`w-full p-2 rounded-lg border text-center transition-all ${ny ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan scale-95 shadow-sm' : 'bg-cyber-bg/40 border-slate-800 text-slate-500'
                    }`}>
                    <div className="text-[9px] font-mono">ny processing</div>
                    <div className="text-xs font-bold font-mono">{results.y2}</div>
                    <div className="text-[8px] font-mono opacity-80 mt-0.5">{to8BitBin(results.y2)}</div>
                  </div>
                </div>

              </div>

              {/* Calculation core ALU block */}
              <div className={`w-full max-w-sm p-4 rounded-xl border flex flex-col items-center justify-center font-mono font-bold transition-all duration-300 ${f ? 'bg-cyber-purple/10 border-cyber-purple text-cyber-purple shadow-neon-purple/5' : 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan shadow-neon-cyan/5'
                }`}>
                <div className="text-[10px] text-slate-400 uppercase tracking-widest">ALU Core Computation (f)</div>
                <div className="text-lg text-white mt-1">
                  {f ? `${results.x2} + ${results.y2} = ${results.fOut}` : `${results.x2} & ${results.y2} = ${results.fOut}`}
                </div>
              </div>

              {/* Output processing stream */}
              <div className="w-full max-w-xs flex flex-col items-center gap-2">
                <div className={`w-full p-2 rounded-lg border text-center transition-all ${no ? 'bg-cyber-pink/15 border-cyber-pink text-cyber-pink scale-95 shadow-sm' : 'bg-cyber-bg/40 border-slate-800 text-slate-500'
                  }`}>
                  <div className="text-[9px] font-mono">no output inversion</div>
                  <div className="text-xs font-bold text-white">{results.finalOut}</div>
                </div>
              </div>

              {/* Final Output Node */}
              <div className="w-full max-w-xs flex items-center justify-between bg-cyber-bg/90 border border-cyber-border rounded-xl p-3.5 px-5 font-mono shadow-md">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500">FINAL OUT</span>
                  <span className="text-2xl font-black text-white">{results.finalOut}</span>
                </div>
                <div className="text-right flex flex-col items-end">
                  <span className="text-[10px] text-slate-500">BINARY STRING</span>
                  <span className="text-sm font-bold text-cyber-cyan">{to8BitBin(results.finalOut)}</span>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* Thai localized pedagogical helpers */}
      <InfoCard
        title="Hardware Layer 2 (Arithmetic Unit)"
        thaiTitle="ทำความเข้าใจเครื่องคิดเลขวิเศษ: ALU"
        metaphor={
          <div className="space-y-2 font-sans">
            <p>
              ลองจินตนาการว่า **ALU** เป็น **"พนักงานต้อนรับผู้ทำตามกฎเหล็ก"** มีสายน้ำสองสาย (X และ Y) ไหลเข้ามา
              เขามีปุ่มสวิตช์ในมือ 6 ปุ่มสำหรับควบคุมกระแสน้ำ:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-300">
              <li>**zx / zy**: อุดท่อน้ำทิ้งไปเลย (ปล่อยให้น้ำไหลเป็น 0)</li>
              <li>**nx / ny**: สลับสีกระแสน้ำเป็นตรงกันข้ามทั้งหมด (แปลงบิต)</li>
              <li>**f**: เลือกว่าจะเอาน้ำมาผสมกันดี (บวกเลขคณิต `+`) หรือจะเช็กช่องตรรกะว่าน้ำผ่านพร้อมกันไหม (`&`)</li>
              <li>**no**: สลับผลลัพธ์ความแรงของน้ำก่อนเปิดก๊อกปล่อยไปที่สถานีถัดไป!</li>
            </ul>
            <p className="mt-1">
              ด้วยการรวมกันของสวิตช์ง่ายๆ แค่ 6 บิตนี้ คอมพิวเตอร์สามารถตอบคำถามคณิตศาสตร์ได้แทบทุกประการในโลกนี้อย่างน่าอัศจรรย์!
            </p>
          </div>
        }
        deepDive={
          <div className="space-y-2 font-sans">
            <p>
              วงจร ALU ของคอมพิวเตอร์ Hack ในวิชา Nand to Tetris ประมวลผลบิตแบบ 16บิต (16-bit) สองจำนวน โดยไม่มีตัวทดข้ามแชนแนลขนาดใหญ่ แต่ใช้การตั้งค่าบิตสวิทช์ตามสูตรคณิตศาสตร์บูลีน (Boolean Arithmetic) เพื่อประหยัดทรานซิสเตอร์
            </p>
            <p className="text-xs text-slate-400">
              * ความรู้เพิ่มเติม: ธงสถานะ (Flags) `zr` และ `ng` ที่ส่งออกจาก ALU มีความสำคัญมากสำหรับ [Layer4_CPU](file:///Users/kanon.che/Documents/nand-2-tertis/src/components/layers/Layer4_CPU.tsx) ในการเลือกว่าคอมพิวเตอร์ควรจะตัดสินใจ 'กระโดดข้ามสายบรรทัดโค้ด' (JUMP Instruction) หรือไม่ เมื่อเจอคำสั่งพวกเงื่อนไขเช่น if-else
            </p>
          </div>
        }
      />
    </div>
  );
};
