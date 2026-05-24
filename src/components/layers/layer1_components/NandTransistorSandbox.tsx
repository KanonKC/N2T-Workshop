import React, { useState } from 'react';
import { PhysWire } from './PhysWire';
import { ViaPad } from './ViaPad';
import { VDDSource, GNDSymbol } from './PowerRails';
import { SkeuomorphicSwitch } from './SkeuomorphicSwitch';
import { TransistorSymbol } from './TransistorSymbol';
import { OutputNode } from './OutputNode';
import { TipCard } from '../../TipCard';

export const NandTransistorSandbox: React.FC = () => {
  // States for Transistor NAND (0 = 0V, 1 = 5V)
  const [nandPhysA, setNandPhysA] = useState<number>(0);
  const [nandPhysB, setNandPhysB] = useState<number>(0);
  const [surgeActive, setSurgeActive] = useState<boolean>(false);

  const isA_5V = nandPhysA === 1;
  const isB_5V = nandPhysB === 1;
  
  const pmosA_ON = !isA_5V;
  const pmosB_ON = !isB_5V;
  const nmosA_ON = isA_5V;
  const nmosB_ON = isB_5V;
  
  const isOut5V = pmosA_ON || pmosB_ON;
  const isOut0V = nmosA_ON && nmosB_ON;
  const outVoltage = isOut5V ? "5V" : "0V";

  const toggleA = () => setNandPhysA(nandPhysA === 1 ? 0 : 1);
  const toggleB = () => setNandPhysB(nandPhysB === 1 ? 0 : 1);

  const triggerSurge = () => {
    setSurgeActive(true);
    setTimeout(() => setSurgeActive(false), 800);
  };

  const activeA = nandPhysA === 1;
  const activeB = nandPhysB === 1;
  const isOut5 = (!activeA || !activeB);

  return (
    <div className="glass-panel p-6 rounded-2xl border border-cyber-border/60 flex flex-col gap-5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyber-pink/5 rounded-full blur-3xl -z-10" />
      
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-sm font-black text-white tracking-wide font-sans flex items-center gap-2">
            <span className="text-cyber-pink">🔬</span>
            <span>จุดกำเนิด Logic Gate: ทรานซิสเตอร์สร้าง NAND Gate (CMOS Physics Sandbox)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1 font-sans">
            เข้าใจกลไกฟิสิกส์ที่เป็นต้นกำเนิดจริงของรหัสศูนย์และหนึ่ง ด้วยการสับสวิตช์กระแสไฟแอนะล็อก **5V (ไฟบวก)** และ **0V (ไฟกราวด์)**
          </p>
        </div>
        <span className="text-[10px] font-mono bg-cyber-pink/15 text-cyber-pink border border-cyber-pink/30 px-3 py-1 rounded-full uppercase tracking-wider hidden sm:inline-block">
          Silicon Transistor Level
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Schematic SVG Viewport - Clickable directly */}
        <div className="lg:col-span-7 bg-cyber-bg/40 border border-slate-800/80 rounded-2xl p-4 flex items-center justify-center relative min-h-[300px]">
          <svg
            viewBox="0 0 540 330"
            width="100%"
            height="100%"
            className="max-h-[300px]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <filter id="neon-glow-phys" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="neon-glow-phys-surge" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <style>{`
              @keyframes signalFlowPhysRed {
                to {
                  stroke-dashoffset: -20;
                }
              }
              @keyframes signalFlowPhysBlue {
                to {
                  stroke-dashoffset: 20;
                }
              }
              @keyframes surgePulse {
                0% {
                  stroke-width: 3.5px;
                  opacity: 0.8;
                }
                50% {
                  stroke-width: 6.5px;
                  opacity: 1;
                }
                100% {
                  stroke-width: 3.5px;
                  opacity: 0.8;
                }
              }
              .animate-signal-red {
                stroke-dasharray: 6 4;
                animation: signalFlowPhysRed 1.2s linear infinite;
              }
              .animate-signal-blue {
                stroke-dasharray: 6 4;
                animation: signalFlowPhysBlue 1.2s linear infinite;
              }
              .animate-signal-surge {
                animation: surgePulse 0.4s ease-in-out infinite alternate;
              }
            `}</style>

            {/* Grid Background */}
            <g opacity="0.03">
              {Array.from({ length: 17 }).map((_, i) => (
                <line key={`h-${i}`} x1="0" y1={i * 20} x2="540" y2={i * 20} stroke="#cbd5e1" strokeWidth="1" />
              ))}
              {Array.from({ length: 28 }).map((_, i) => (
                <line key={`v-${i}`} x1={i * 20} y1="0" x2={i * 20} y2="330" stroke="#cbd5e1" strokeWidth="1" />
              ))}
            </g>

            {/* ==================== DETAILED ORTHOGONAL PCB COPPER TRACES ==================== */}
            
            {/* VDD Power Rail (5V) - Always active red */}
            <PhysWire d="M 40 30 L 500 30" color="red" width={4.5} surgeActive={surgeActive} />
            
            {/* GND Ground Rail (0V) - Always active blue */}
            <PhysWire d="M 40 300 L 500 300" color="blue" width={4.5} surgeActive={surgeActive} />

            {/* VDD connects down to PMOS A Source */}
            <PhysWire d="M 150 30 L 150 80" color="red" width={2.5} surgeActive={surgeActive} />
            
            {/* VDD connects down to PMOS B Source */}
            <PhysWire d="M 270 30 L 270 80" color="red" width={2.5} surgeActive={surgeActive} />

            {/* PMOS A Q1 Drain to Output Junction */}
            <PhysWire d="M 150 100 L 150 140 L 210 140" color={pmosA_ON ? 'red' : 'gray'} width={2.5} surgeActive={surgeActive} />
            
            {/* PMOS B Q2 Drain to Output Junction */}
            <PhysWire d="M 270 100 L 270 140 L 210 140" color={pmosB_ON ? 'red' : 'gray'} width={2.5} surgeActive={surgeActive} />

            {/* Junction to Output Pin */}
            <PhysWire d="M 210 140 L 420 140" color={isOut5V ? 'red' : 'blue'} width={3.2} surgeActive={surgeActive} />

            {/* Output Junction down to NMOS A Q3 Drain */}
            <PhysWire d="M 210 140 L 210 175" color={isOut0V ? 'blue' : 'gray'} width={2.5} surgeActive={surgeActive} />

            {/* NMOS A Q3 Source to NMOS B Q4 Drain */}
            <PhysWire d="M 210 195 L 210 235" color={isOut0V ? 'blue' : 'gray'} width={2.5} surgeActive={surgeActive} />

            {/* NMOS B Q4 Source to GND Rail */}
            <PhysWire d="M 210 255 L 210 300" color="blue" width={2.5} surgeActive={surgeActive} />

            {/* ----- Control Gates Wires ----- */}
            
            {/* Input A Switch connections to PMOS A (Q1) gate and NMOS B (Q4) gate */}
            <PhysWire d="M 60 90 L 115 90" color={isA_5V ? 'red' : 'blue'} width={2} surgeActive={surgeActive} />
            <PhysWire d="M 115 90 L 130 90 L 130 245 L 175 245" color={isA_5V ? 'red' : 'blue'} width={2} surgeActive={surgeActive} />

            {/* Input B Switch connections to PMOS B (Q2) gate and NMOS A (Q3) gate with jumper bridges */}
            <PhysWire d="M 60 200 L 122 200 A 8 8 0 0 1 138 200 L 202 200 A 8 8 0 0 1 218 200 L 235 200" color={isB_5V ? 'red' : 'blue'} width={2} surgeActive={surgeActive} />
            <PhysWire d="M 235 200 L 235 148 A 8 8 0 0 1 235 132 L 235 90" color={isB_5V ? 'red' : 'blue'} width={2} surgeActive={surgeActive} />
            <PhysWire d="M 175 200 L 175 185" color={isB_5V ? 'red' : 'blue'} width={2} surgeActive={surgeActive} />

            {/* Pull-Up Resistor Schematic Representation (Output node reference to VDD) */}
            <PhysWire d="M 340 30 L 340 60" color="red" width={1.5} surgeActive={surgeActive} />
            {/* Resistor zigzag */}
            <path d="M 340 60 L 335 63 L 345 68 L 335 73 L 345 78 L 335 83 L 345 88 L 340 91 L 340 140" fill="none" stroke={isOut5V ? "#ef4444" : "#475569"} strokeWidth="2" strokeLinejoin="round" />
            <PhysWire d="M 340 140 L 390 140" color={isOut5V ? 'red' : 'blue'} width={1.5} surgeActive={surgeActive} />
            <text x="350" y="78" fill="#64748b" fontSize="7.5" fontFamily="monospace">10kΩ</text>
            <text x="350" y="68" fill="#64748b" fontSize="7" fontFamily="sans-serif">Pull-up</text>

            {/* ==================== PCB VIA PADS ==================== */}
            <ViaPad cx={150} cy={30} activeColor="#ef4444" onClick={triggerSurge} />
            <ViaPad cx={270} cy={30} activeColor="#ef4444" onClick={triggerSurge} />
            <ViaPad cx={340} cy={30} activeColor="#ef4444" onClick={triggerSurge} />
            
            <ViaPad cx={150} cy={140} activeColor={pmosA_ON ? "#ef4444" : "#1e293b"} onClick={triggerSurge} />
            <ViaPad cx={270} cy={140} activeColor={pmosB_ON ? "#ef4444" : "#1e293b"} onClick={triggerSurge} />
            <ViaPad cx={210} cy={140} activeColor={isOut5V ? "#ef4444" : "#3b82f6"} onClick={triggerSurge} />
            <ViaPad cx={340} cy={140} activeColor={isOut5V ? "#ef4444" : "#3b82f6"} onClick={triggerSurge} />
            <ViaPad cx={210} cy={300} activeColor="#3b82f6" onClick={triggerSurge} />
            
            {/* Signal Branching Vias */}
            <ViaPad cx={115} cy={90} activeColor={isA_5V ? "#ef4444" : "#3b82f6"} onClick={triggerSurge} />
            <ViaPad cx={175} cy={200} activeColor={isB_5V ? "#ef4444" : "#3b82f6"} onClick={triggerSurge} />
            <ViaPad cx={235} cy={200} activeColor={isB_5V ? "#ef4444" : "#3b82f6"} onClick={triggerSurge} />

            {/* ==================== DYNAMIC SEMICONDUCTOR TRANSISTORS ==================== */}
            <TransistorSymbol x={150} y={90} type="PMOS" label="Q1" tag="PMOS A" isOn={pmosA_ON} gateActive={!isA_5V} onToggle={toggleA} />
            <TransistorSymbol x={270} y={90} type="PMOS" label="Q2" tag="PMOS B" isOn={pmosB_ON} gateActive={!isB_5V} onToggle={toggleB} />
            <TransistorSymbol x={210} y={185} type="NMOS" label="Q3" tag="NMOS A" isOn={nmosA_ON} gateActive={isB_5V} onToggle={toggleB} />
            <TransistorSymbol x={210} y={245} type="NMOS" label="Q4" tag="NMOS B" isOn={nmosB_ON} gateActive={isA_5V} onToggle={toggleA} />

            {/* ==================== SKEUOMORPHIC TERMINALS & CONTROL PORTS ==================== */}
            <SkeuomorphicSwitch cx={60} cy={90} value={nandPhysA} label="IN A" onToggle={toggleA} />
            <SkeuomorphicSwitch cx={60} cy={200} value={nandPhysB} label="IN B" onToggle={toggleB} />

            <VDDSource x={40} y={30} onClick={triggerSurge} />
            <GNDSymbol x={40} y={300} onClick={triggerSurge} />

            {/* Output node display */}
            <OutputNode isOut5V={isOut5V} outVoltage={outVoltage} onClick={triggerSurge} />
          </svg>
          
          <TipCard className="absolute bottom-2 left-2 z-10 max-w-[320px]">
            <span className="text-cyber-cyan font-semibold">การคลิกโต้ตอบบนบอร์ด:</span> กดคลิกตรงหัวปุ่มกลมสวิทช์ <span className="text-white font-mono font-bold">5V/0V</span> หรือกล่องของสลัก <span className="text-white font-mono font-bold">PMOS / NMOS</span> ตัวพิมพ์เขียวเพื่อทดสอบสับกระแสสัญญาณได้โดยตรง!
          </TipCard>
        </div>

        {/* Interactive controls and descriptions */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          
          <div className="bg-cyber-bg/50 p-4 rounded-xl flex flex-col gap-4 border border-cyber-border/40">
            <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase block">สวิตช์แผงควบคุมไฟนำเข้า (Analog Switches Panel)</span>
            
            {/* Switch A */}
            <div className="flex flex-col gap-3 bg-slate-950/40 p-3 rounded-lg border border-slate-800/60">
              <div>
                <strong className="text-xs text-slate-300 block font-sans">แรงดันไฟฟ้าขาเข้า A (Input A)</strong>
                <span className="text-[10px] text-slate-500 font-sans block mt-0.5">สถานะดิจิทัล: {nandPhysA === 1 ? "1 (HIGH)" : "0 (LOW)"}</span>
              </div>
              <div className="flex rounded-lg overflow-hidden border border-slate-800 w-full">
                <button
                  onClick={() => setNandPhysA(0)}
                  className={`flex-1 py-1.5 cursor-pointer font-mono font-bold text-xs transition-all text-center ${
                    nandPhysA === 0 ? 'bg-cyber-blue text-white font-extrabold shadow-md' : 'bg-transparent text-slate-500'
                  }`}
                >
                  0V (GND)
                </button>
                <button
                  onClick={() => setNandPhysA(1)}
                  className={`flex-1 py-1.5 cursor-pointer font-mono font-bold text-xs transition-all text-center ${
                    nandPhysA === 1 ? 'bg-cyber-pink text-white font-extrabold shadow-md' : 'bg-transparent text-slate-500'
                  }`}
                >
                  5V (VDD)
                </button>
              </div>
            </div>

            {/* Switch B */}
            <div className="flex flex-col gap-3 bg-slate-950/40 p-3 rounded-lg border border-slate-800/60">
              <div>
                <strong className="text-xs text-slate-300 block font-sans">แรงดันไฟฟ้าขาเข้า B (Input B)</strong>
                <span className="text-[10px] text-slate-500 font-sans block mt-0.5">สถานะดิจิทัล: {nandPhysB === 1 ? "1 (HIGH)" : "0 (LOW)"}</span>
              </div>
              <div className="flex rounded-lg overflow-hidden border border-slate-800 w-full">
                <button
                  onClick={() => setNandPhysB(0)}
                  className={`flex-1 py-1.5 cursor-pointer font-mono font-bold text-xs transition-all text-center ${
                    nandPhysB === 0 ? 'bg-cyber-blue text-white font-extrabold shadow-md' : 'bg-transparent text-slate-500'
                  }`}
                >
                  0V (GND)
                </button>
                <button
                  onClick={() => setNandPhysB(1)}
                  className={`flex-1 py-1.5 cursor-pointer font-mono font-bold text-xs transition-all text-center ${
                    nandPhysB === 1 ? 'bg-cyber-pink text-white font-extrabold shadow-md' : 'bg-transparent text-slate-500'
                  }`}
                >
                  5V (VDD)
                </button>
              </div>
            </div>

          </div>

          {/* Current State Explanation box */}
          <div className="flex-grow p-4 bg-slate-950/50 rounded-xl border border-slate-800/80 flex flex-col justify-between">
            <div>
              <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase block mb-1.5">สถานะของกระแสไฟฟ้าขาออก (Electric Output Analysis)</span>
              <div className="text-xs text-slate-300 font-sans leading-relaxed">
                {isOut5 ? (
                  <p>
                    ⚡ เนื่องจากป้อนไฟต่ำ <strong className="text-cyber-cyan font-bold font-mono">0V</strong> เข้าฝั่ง 
                    {(!activeA && !activeB) ? " A และ B " : (!activeA ? " A " : " B ")} 
                    ส่งผลให้สวิตช์ทรานซิสเตอร์ชนิด <strong className="text-red-400 font-semibold font-mono">PMOS</strong> ด้านบน
                    {(!activeA && !activeB) ? " ทั้ง Q1 และ Q2 " : (!activeA ? " Q1 " : " Q2 ")} 
                    สับสวิตช์เชื่อมกระแสไฟฟ้าจากราง VDD กระแสไฟจึงไหลส่องสว่างนำศักย์ไฟฟ้า **5V** ตรงเข้าขั้วเอาต์พุตได้สำเร็จ!
                  </p>
                ) : (
                  <p>
                    🕳️ เนื่องจากป้อนไฟสูง <strong className="text-cyber-pink font-bold font-mono">5V</strong> เข้าฝั่ง A และ B ทั้งคู่ 
                    ทรานซิสเตอร์ชนิด **PMOS ด้านบนตัดการเชื่อมต่อทั้งหมด** ในขณะที่สวิตช์ชนิด 
                    <strong className="text-cyber-cyan font-semibold font-mono">NMOS ทั้งคู่ (Q3 และ Q4) สับสวิตช์เป็น ON แบบอนุกรม</strong> 
                    เชื่อมสายกระแสจาก Output ให้ไหลถ่ายโอนพุ่งลงราง Ground ผลลัพธ์ที่ขั้วจึงได้แรงดันไฟต่ำ **0V** เสมอ!
                  </p>
                )}
              </div>
            </div>
            
            <span className="text-[10px] text-slate-550 font-sans mt-3 border-t border-slate-900 pt-2 block">
              📌 **เคล็ดลับผู้เริ่มเรียน:** นี่คือเหตุผลที่ **NAND Gate** ได้คำตอบเป็น 1 (5V) เกือบทุกกรณี และจะดับเป็น 0 (0V) เฉพาะเมื่อป้อนบิตกระแสไฟฟ้า 1 (5V) เข้ามาพร้อมกันเท่านั้น!
            </span>
          </div>

        </div>

      </div>
    </div>
  );
};
