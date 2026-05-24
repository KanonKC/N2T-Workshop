import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { InfoCard } from '../InfoCard';
import { TipCard } from '../TipCard';
import { CheckCircle2 } from 'lucide-react';
import { NandTransistorSandbox } from './layer1_components/NandTransistorSandbox';

interface GateConfig {
  name: string;
  desc: string;
  inputs: string[];
  truthTable: Array<{ inputs: number[]; output: number }>;
  hdlCode: string;
  metaphor: string;
  deepDive: string;
  compute: (inputs: number[]) => number;
}

export const Layer1_Gates: React.FC = () => {
  const [selectedGate, setSelectedGate] = useState<string>('NAND');
  const [inputVals, setInputVals] = useState<Record<string, number>>({ A: 0, B: 0, Sel: 0 });
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [showBlueprint, setShowBlueprint] = useState<boolean>(false);

  // States for Combinational Logic Circuits
  const [selectedCircuit, setSelectedCircuit] = useState<'MUX' | 'HALF_ADDER' | 'FULL_ADDER'>('MUX');
  const [muxInputs, setMuxInputs] = useState<{ A: number; B: number; Sel: number }>({ A: 0, B: 0, Sel: 0 });
  const [halfAdderInputs, setHalfAdderInputs] = useState<{ A: number; B: number }>({ A: 0, B: 0 });
  const [fullAdderInputs, setFullAdderInputs] = useState<{ A: number; B: number; Cin: number }>({ A: 0, B: 0, Cin: 0 });


  const gates: Record<string, GateConfig> = {
    NAND: {
      name: "NAND",
      desc: "จุดเริ่มต้นของสรรพสิ่ง ประตูตรรกะมูลฐานที่เป็นหัวใจของวิชา Nand to Tetris",
      inputs: ["A", "B"],
      compute: (args) => (args[0] === 1 && args[1] === 1 ? 0 : 1),
      truthTable: [
        { inputs: [0, 0], output: 1 },
        { inputs: [0, 1], output: 1 },
        { inputs: [1, 0], output: 1 },
        { inputs: [1, 1], output: 0 },
      ],
      metaphor: "ลองนึกถึง 'ผู้คุมประตูสุดแปลก' เขาจะใจดีเปิดไฟสีเขียวให้ผ่านเสมอ ยกเว้นแต่ว่ามีคนขอผ่านพร้อมกัน 2 คน (A และ B เป็น 1 ทั้งคู่) เขาถึงจะปิดประตูดังปัง! (Output เป็น 0)",
      deepDive: "NAND (Not-AND) เป็น 'Universal Gate' หมายความว่าเมื่อนำประตู NAND มาต่อไขว้เชื่อมโยงกันอย่างถูกวิธี เราจะสามารถสร้างประตูตรรกะอื่นๆ ทุกชิ้นในคอมพิวเตอร์ได้ทั้งหมด รวมถึงแผงวงจรคำนวณและหน่วยความจำแรมด้วย!",
      hdlCode: `CHIP Nand {
    IN a, b;
    OUT out;
    BUILTIN;
}`
    },
    NOT: {
      name: "NOT (Inverter)",
      desc: "ประตูตรรกะกลับค่า ทำหน้าที่แปลงจาก 0 เป็น 1 และ 1 เป็น 0",
      inputs: ["A"],
      compute: (args) => (args[0] === 0 ? 1 : 0),
      truthTable: [
        { inputs: [0], output: 1 },
        { inputs: [1], output: 0 },
      ],
      metaphor: "เปรียบเสมือน 'เด็กดื้อค้านทุกเรื่อง' ถ้าสั่งให้ยืน (1) เขาจะนั่ง (0) ถ้าสั่งให้นั่ง (0) เขาจะยืน (1) กลับคำสั่งทุกกรณีอย่างสม่ำเสมอ!",
      deepDive: "ในทางฮาร์ดแวร์ เราสร้าง NOT จาก NAND ได้ง่ายๆ โดยนำพอร์ตอินพุตทั้งสองช่องของ NAND มาผูกติดกันเป็นเส้นเดียว (Short-circuiting the inputs of a NAND gate).",
      hdlCode: `CHIP Not {
    IN in;
    OUT out;

    PARTS:
    Nand(a=in, b=in, out=out);
}`
    },
    AND: {
      name: "AND",
      desc: "ประตูตรรกะ 'และ' ผลลัพธ์จะเป็น 1 ก็ต่อเมื่ออินพุตทั้งหมดเป็น 1 เท่านั้น",
      inputs: ["A", "B"],
      compute: (args) => (args[0] === 1 && args[1] === 1 ? 1 : 0),
      truthTable: [
        { inputs: [0, 0], output: 0 },
        { inputs: [0, 1], output: 0 },
        { inputs: [1, 0], output: 0 },
        { inputs: [1, 1], output: 1 },
      ],
      metaphor: "เปรียบเสมือน 'ระบบเปิดนิรภัยตู้เซฟธนาคาร' ที่ต้องการกุญแจสองดอกหมุนพร้อมกัน ดอกที่หนึ่ง (A) และ ดอกที่สอง (B) ต้องบิดหมุนเปิดทั้งคู่ ตู้เซฟถึงจะปลดล็อกยินยอมให้เข้าไปได้!",
      deepDive: "เราสร้างประตู AND ได้โดยนำผลลัพธ์จาก NAND มาต่อผ่านประตู NOT อีกทีหนึ่ง เนื่องจาก AND คือ ค่าตรงข้ามของ NAND (AND = NOT(NAND)).",
      hdlCode: `CHIP And {
    IN a, b;
    OUT out;

    PARTS:
    Nand(a=a, b=b, out=nandOut);
    Not(in=nandOut, out=out);
}`
    },
    OR: {
      name: "OR",
      desc: "ประตูตรรกะ 'หรือ' ผลลัพธ์จะเป็น 1 ขอเพียงแค่อินพุตตัวใดตัวหนึ่ง (หรือทั้งคู่) เป็น 1",
      inputs: ["A", "B"],
      compute: (args) => (args[0] === 1 || args[1] === 1 ? 1 : 0),
      truthTable: [
        { inputs: [0, 0], output: 0 },
        { inputs: [0, 1], output: 1 },
        { inputs: [1, 0], output: 1 },
        { inputs: [1, 1], output: 1 },
      ],
      metaphor: "เปรียบเสมือน 'ระบบแจ้งเตือนไฟไหม้' ซึ่งมีเซนเซอร์ดักจับความร้อน (A) หรือ เซนเซอร์ดักจับควัน (B) หากตัวใดตัวหนึ่งส่งสัญญาณเตือนมา หรือเตือนทั้งสองตัวพร้อมกัน เสียงไซเรนก็จะดังแจ้งเตือนภัยทันที!",
      deepDive: "ในการสร้าง OR จาก NAND เราจะใช้สมบัติทางคณิตศาสตร์แบบบูลีนที่เรียกว่า 'De Morgan's Laws' โดยแปลงอินพุต A และ B ด้วยประตู NOT ก่อน แล้วนำอินพุตทั้งสองที่ถูกแปลงแล้วมาเข้าประตู NAND",
      hdlCode: `CHIP Or {
    IN a, b;
    OUT out;

    PARTS:
    Not(in=a, out=notA);
    Not(in=b, out=notB);
    Nand(a=notA, b=notB, out=out);
}`
    },
    XOR: {
      name: "XOR (Exclusive OR)",
      desc: "ประตูตรรกะ 'อย่างใดอย่างหนึ่งเท่านั้น' ผลลัพธ์จะเป็น 1 เมื่ออินพุตต่างกัน",
      inputs: ["A", "B"],
      compute: (args) => (args[0] !== args[1] ? 1 : 0),
      truthTable: [
        { inputs: [0, 0], output: 0 },
        { inputs: [0, 1], output: 1 },
        { inputs: [1, 0], output: 1 },
        { inputs: [1, 1], output: 0 },
      ],
      metaphor: "เปรียบเหมือน 'ไม้กระดกในสนามเด็กเล่น' ที่ปลายข้างหนึ่งต้องลอยขึ้นขณะอีกข้างหนึ่งติดพื้น มันจะอยู่ในสถานะทำงานเมื่อน้ำหนักอินพุตไม่สมดุลกัน (อินพุตตัวหนึ่งสูง 1 และอีกตัวต่ำ 0) หากหนักเท่ากันมันจะหยุดอยู่เฉยๆ!",
      deepDive: "XOR มีบทบาทสำคัญอย่างยิ่งในการออกแบบ 'ตัวบวกเลขคณิต' (Adder) เนื่องจากบิตผลลัพธ์ของการบวกเลขฐานสอง (Sum bit) จะมีพฤเบิกสอดรับกับฟังก์ชัน XOR ทุกประการ",
      hdlCode: `CHIP Xor {
    IN a, b;
    OUT out;

    PARTS:
    Not(in=a, out=notA);
    Not(in=b, out=notB);
    And(a=a, b=notB, out=aAndNotB);
    And(a=notA, b=b, out=notAAndB);
    Or(a=aAndNotB, b=notAAndB, out=out);
}`
    },
    XNOR: {
      name: "XNOR (Exclusive NOR)",
      desc: "ประตูตรรกะตรวจความเหมือน ผลลัพธ์จะเป็น 1 ก็ต่อเมื่ออินพุตทั้งสองมีค่าเท่ากัน",
      inputs: ["A", "B"],
      compute: (args) => (args[0] === args[1] ? 1 : 0),
      truthTable: [
        { inputs: [0, 0], output: 1 },
        { inputs: [0, 1], output: 0 },
        { inputs: [1, 0], output: 0 },
        { inputs: [1, 1], output: 1 },
      ],
      metaphor: "เปรียบเหมือน 'คู่รักแท้ที่ศีลเสมอกัน' พวกเขาจะจับมือส่งไฟสีชมพูประกายสว่างไสว (1) เมื่อคิดเห็นตรงกันเท่านั้น! หากคนหนึ่งอยากไปซ้าย (0) แต่อีกคนอยากไปขวา (1) หรือมีความเห็นต่างกัน ความรักความสว่างก็จะดับลงทันที (0)!",
      deepDive: "XNOR (Exclusive NOR) ทำหน้าที่เป็นตัวตรวจสอบความเท่ากัน (Equivalence Detector) ในทางดิจิทัล มักใช้ในวงจรเปรียบเทียบข้อมูลและการเข้ารหัสเพื่อหาจุดผิดพลาด (Parity check)",
      hdlCode: `CHIP Xnor {
    IN a, b;
    OUT out;

    PARTS:
    Xor(a=a, b=b, out=xorOut);
    Not(in=xorOut, out=out);
}`
    }
  };

  const handleGateSelect = (gateName: string) => {
    setSelectedGate(gateName);
    setIsSuccess(false);
    setShowBlueprint(false);
  };

  const currentGate = gates[selectedGate];

  const handleToggleInput = (inputName: string) => {
    setInputVals(prev => {
      const newVal = prev[inputName] === 0 ? 1 : 0;
      const nextInputs = { ...prev, [inputName]: newVal };
      
      const currentInputsArray = currentGate.inputs.map(i => nextInputs[i]);
      const currentOutput = currentGate.compute(currentInputsArray);

      if (selectedGate === 'XNOR' && nextInputs.A === 1 && nextInputs.B === 1 && currentOutput === 1) {
        setIsSuccess(true);
      } else {
        setIsSuccess(false);
      }

      return nextInputs;
    });
  };

  const activeInputValues = currentGate.inputs.map(inputKey => inputVals[inputKey]);
  const gateOutput = currentGate.compute(activeInputValues);

  const renderGateSymbol = (gateName: string, className = "w-16 h-10") => {
    switch (gateName) {
      case 'NAND':
        return (
          <svg className={`${className} text-current`} viewBox="0 0 100 50">
            <line x1="10" y1="15" x2="35" y2="15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <line x1="10" y1="35" x2="35" y2="35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M 35 5 L 60 5 A 20 20 0 0 1 60 45 L 35 45 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="66" cy="25" r="4.5" fill="none" stroke="currentColor" strokeWidth="3" />
            <line x1="72" y1="25" x2="90" y2="25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      case 'NOT':
        return (
          <svg className={`${className} text-current`} viewBox="0 0 100 50">
            <line x1="15" y1="25" x2="35" y2="25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <polygon points="35,10 65,25 35,40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="70.5" cy="25" r="4.5" fill="none" stroke="currentColor" strokeWidth="3" />
            <line x1="76" y1="25" x2="90" y2="25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      case 'AND':
        return (
          <svg className={`${className} text-current`} viewBox="0 0 100 50">
            <line x1="10" y1="15" x2="35" y2="15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <line x1="10" y1="35" x2="35" y2="35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M 35 5 L 60 5 A 20 20 0 0 1 60 45 L 35 45 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
            <line x1="80" y1="25" x2="95" y2="25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      case 'OR':
        return (
          <svg className={`${className} text-current`} viewBox="0 0 100 50">
            <line x1="10" y1="15" x2="32" y2="15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <line x1="10" y1="35" x2="32" y2="35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M 28 5 C 38 5, 53 5, 73 25 C 53 45, 38 45, 28 45 C 36 35, 36 15, 28 5 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="73" y1="25" x2="90" y2="25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      case 'XOR':
        return (
          <svg className={`${className} text-current`} viewBox="0 0 100 50">
            <line x1="10" y1="15" x2="25" y2="15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <line x1="10" y1="35" x2="25" y2="35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M 18 5 C 26 15, 26 35, 18 45" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M 24 5 C 34 5, 49 5, 69 25 C 49 45, 34 45, 24 45 C 32 35, 32 15, 24 5 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="69" y1="25" x2="90" y2="25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      case 'XNOR':
        return (
          <svg className={`${className} text-current`} viewBox="0 0 100 50">
            {/* XOR Back Curve */}
            <path d="M 12 15 C 20 23, 20 27, 12 35" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M 18 15 C 26 23, 26 27, 18 35" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <line x1="10" y1="15" x2="21" y2="15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <line x1="10" y1="35" x2="21" y2="35" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            {/* OR Shape Body */}
            <path d="M 20 5 C 30 5, 45 5, 65 25 C 45 45, 30 45, 20 45 C 28 35, 28 15, 20 5 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {/* NOT Inversion bubble */}
            <circle cx="71" cy="25" r="4.5" fill="none" stroke="currentColor" strokeWidth="3" />
            <line x1="77" y1="25" x2="90" y2="25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );
      default:
        return null;
    }
  };

  const renderBlueprintSVG = () => {
    const bpA = inputVals.A;
    const bpB = inputVals.B;
    
    if (selectedGate === 'AND') {
      const pmosA_ON = bpA === 0;
      const pmosB_ON = bpB === 0;
      const nmosA_ON = bpA === 1;
      const nmosB_ON = bpB === 1;
      const nandOutVal = (bpA === 1 && bpB === 1) ? 0 : 1;
      const invPmos_ON = nandOutVal === 0;
      const invNmos_ON = nandOutVal === 1;
      const finalAndOut = nandOutVal === 0 ? 1 : 0;

      return (
        <div className="w-full flex flex-col items-center">
          <span className="text-[10px] font-mono uppercase text-slate-500 tracking-widest mb-2">
            วงจรรวมระดับซิลิคอน (Silicon-Level CMOS AND Gate)
          </span>
          <svg className="w-full min-w-[580px] max-w-[660px] h-[300px]" viewBox="0 0 700 340">
            <line x1="80" y1="20" x2="620" y2="20" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
            <text x="80" y="15" fill="#f59e0b" className="text-[10px] font-mono font-bold">VDD (+5V)</text>
            
            <line x1="80" y1="320" x2="620" y2="320" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
            <text x="80" y="335" fill="#3b82f6" className="text-[10px] font-mono font-bold">GND (0V)</text>
            
            <rect x="90" y="35" width="280" height="265" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" rx="8" />
            <text x="100" y="50" fill="#64748b" className="text-[10px] font-mono font-bold">PART 1: CMOS NAND GATE</text>
            
            {/* Input A Stack Node */}
            <g className="cursor-pointer" onClick={() => handleToggleInput('A')}>
              <circle cx="80" cy="90" r="12" fill="#0b0f19" stroke={bpA === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={bpA === 1 ? { filter: 'url(#neon-glow-phys)' } : undefined} />
              <text x="80" y="94" textAnchor="middle" fill={bpA === 1 ? "#06b6d4" : "#94a3b8"} className="text-[11px] font-mono font-black">{bpA}</text>
              <text x="80" y="114" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">IN A</text>
            </g>

            {/* Input B Stack Node */}
            <g className="cursor-pointer" onClick={() => handleToggleInput('B')}>
              <circle cx="80" cy="200" r="12" fill="#0b0f19" stroke={bpB === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={bpB === 1 ? { filter: 'url(#neon-glow-phys)' } : undefined} />
              <text x="80" y="204" textAnchor="middle" fill={bpB === 1 ? "#06b6d4" : "#94a3b8"} className="text-[11px] font-mono font-black">{bpB}</text>
              <text x="80" y="224" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">IN B</text>
            </g>

            {/* Input A Wiring paths to PMOS A & NMOS A */}
            <path d="M 92 90 L 96 90 L 96 68 L 145 68" fill="none" stroke={bpA === 1 ? "#ec4899" : "#1e293b"} strokeWidth="2.5" />
            <path d="M 92 90 L 96 90 L 96 179 L 205 179" fill="none" stroke={bpA === 1 ? "#ec4899" : "#1e293b"} strokeWidth="2.5" />

            {/* Input B Wiring paths to PMOS B & NMOS B */}
            <path d="M 68 200 L 50 200 L 50 50 L 152 50 A 8 8 0 0 1 168 50 L 265 50 L 265 68" fill="none" stroke={bpB === 1 ? "#ec4899" : "#1e293b"} strokeWidth="2.5" />
            <path d="M 92 200 L 96 200 L 96 249 L 205 249" fill="none" stroke={bpB === 1 ? "#ec4899" : "#1e293b"} strokeWidth="2.5" />

            <g className="cursor-pointer" onClick={() => handleToggleInput('A')}>
              <text x="115" y="105" fill="#94a3b8" className="text-[9px] font-mono">Q1 (PMOS A)</text>
              <line x1="160" y1="20" x2="160" y2="70" stroke={pmosA_ON ? "#f59e0b" : "#1e293b"} strokeWidth="2" />
              <line x1="140" y1="90" x2="180" y2="90" stroke={pmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="160" y1="70" x2="160" y2="90" stroke={pmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="160" y1="90" x2="160" y2="120" stroke={pmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <circle cx="160" cy="74" r="3" fill="#020617" stroke={bpA === 0 ? "#06b6d4" : "#475569"} strokeWidth="1.5" />
              <line x1="145" y1="68" x2="175" y2="68" stroke={bpA === 0 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line 
                x1="160" 
                y1="77" 
                x2={pmosA_ON ? "160" : "175"} 
                y2={pmosA_ON ? "90" : "84"} 
                stroke={pmosA_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <g className="cursor-pointer" onClick={() => handleToggleInput('B')}>
              <text x="300" y="105" fill="#94a3b8" className="text-[9px] font-mono">Q2 (PMOS B)</text>
              <line x1="280" y1="20" x2="280" y2="70" stroke={pmosB_ON ? "#f59e0b" : "#1e293b"} strokeWidth="2" />
              <line x1="260" y1="90" x2="300" y2="90" stroke={pmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="280" y1="70" x2="280" y2="90" stroke={pmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="280" y1="90" x2="280" y2="120" stroke={pmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <circle cx="280" cy="74" r="3" fill="#020617" stroke={bpB === 0 ? "#06b6d4" : "#475569"} strokeWidth="1.5" />
              <line x1="265" y1="68" x2="295" y2="68" stroke={bpB === 0 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line 
                x1="280" 
                y1="77" 
                x2={pmosB_ON ? "280" : "295"} 
                y2={pmosB_ON ? "90" : "84"} 
                stroke={pmosB_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <line x1="160" y1="120" x2="280" y2="120" stroke={nandOutVal === 1 ? "#f59e0b" : "#1e293b"} strokeWidth="2.5" />
            <line x1="220" y1="120" x2="220" y2="155" stroke={nandOutVal === 1 ? "#f59e0b" : "#1e293b"} strokeWidth="2.5" />

            <g className="cursor-pointer" onClick={() => handleToggleInput('A')}>
              <text x="135" y="195" fill="#94a3b8" className="text-[9px] font-mono">Q3 (NMOS A)</text>
              <line x1="220" y1="155" x2="220" y2="175" stroke={nandOutVal === 1 ? "#06b6d4" : (bpA === 1 ? "#3b82f6" : "#1e293b")} strokeWidth="2" />
              <line x1="200" y1="195" x2="240" y2="195" stroke={nmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="220" y1="175" x2="220" y2="195" stroke={nmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="220" y1="195" x2="220" y2="225" stroke={nmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="205" y1="179" x2="235" y2="179" stroke={bpA === 1 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line 
                x1="220" 
                y1="179" 
                x2={nmosA_ON ? "220" : "235"} 
                y2={nmosA_ON ? "195" : "190"} 
                stroke={nmosA_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <g className="cursor-pointer" onClick={() => handleToggleInput('B')}>
              <text x="135" y="265" fill="#94a3b8" className="text-[9px] font-mono">Q4 (NMOS B)</text>
              <line x1="220" y1="225" x2="220" y2="245" stroke={(bpA === 1 && bpB === 1) ? "#3b82f6" : "#1e293b"} strokeWidth="2.5" />
              <line x1="200" y1="265" x2="240" y2="265" stroke={nmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="200" y1="245" x2="200" y2="265" stroke={nmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="200" y1="265" x2="200" y2="295" stroke={nmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="205" y1="249" x2="235" y2="249" stroke={bpB === 1 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="220" y1="295" x2="220" y2="320" stroke="#3b82f6" strokeWidth="2.5" />
              <line 
                x1="220" 
                y1="249" 
                x2={nmosB_ON ? "220" : "235"} 
                y2={nmosB_ON ? "265" : "260"} 
                stroke={nmosB_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <circle cx="220" cy="155" r="4.5" fill={nandOutVal === 1 ? "#f59e0b" : "#3b82f6"} />
            <line x1="220" y1="155" x2="420" y2="155" stroke={nandOutVal === 1 ? "#f59e0b" : "#3b82f6"} strokeWidth="3" />
            <text x="310" y="145" fill={nandOutVal === 1 ? "#f59e0b" : "#3b82f6"} className="text-[9px] font-mono font-bold">NAND_OUT = {nandOutVal}</text>

            <rect x="440" y="35" width="220" height="265" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" rx="8" />
            <text x="450" y="50" fill="#64748b" className="text-[10px] font-mono font-bold">PART 2: CMOS NOT / INVERTER</text>

            <g>
              <text x="460" y="105" fill="#94a3b8" className="text-[9px] font-mono">Q5 (PMOS)</text>
              <line x1="530" y1="20" x2="530" y2="70" stroke={invPmos_ON ? "#f59e0b" : "#1e293b"} strokeWidth="2" />
              <line x1="510" y1="90" x2="550" y2="90" stroke={invPmos_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="530" y1="70" x2="530" y2="90" stroke={invPmos_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="530" y1="90" x2="530" y2="130" stroke={invPmos_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <circle cx="530" cy="74" r="3" fill="#020617" stroke={nandOutVal === 0 ? "#06b6d4" : "#475569"} strokeWidth="1.5" />
              <line x1="515" y1="68" x2="545" y2="68" stroke={nandOutVal === 0 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="420" y1="155" x2="480" y2="155" stroke={nandOutVal === 1 ? "#f59e0b" : "#3b82f6"} strokeWidth="2.5" />
              <path d="M 480,155 L 480,68 L 515,68" fill="none" stroke={nandOutVal === 1 ? "#f59e0b" : "#3b82f6"} strokeWidth="2.5" />
              <line 
                x1="530" 
                y1="77" 
                x2={invPmos_ON ? "530" : "545"} 
                y2={invPmos_ON ? "90" : "84"} 
                stroke={invPmos_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <g>
              <text x="460" y="250" fill="#94a3b8" className="text-[9px] font-mono">Q6 (NMOS)</text>
              <line x1="530" y1="190" x2="530" y2="230" stroke={invNmos_ON ? "#3b82f6" : "#1e293b"} strokeWidth="2" />
              <line x1="510" y1="250" x2="550" y2="250" stroke={invNmos_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="530" y1="230" x2="530" y2="250" stroke={invNmos_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="530" y1="250" x2="530" y2="295" stroke={invNmos_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="515" y1="229" x2="545" y2="229" stroke={nandOutVal === 1 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <path d="M 480,155 L 480,229 L 515,229" fill="none" stroke={nandOutVal === 1 ? "#f59e0b" : "#3b82f6"} strokeWidth="2.5" />
              <line x1="530" y1="295" x2="530" y2="320" stroke="#3b82f6" strokeWidth="2.5" />
              <line 
                x1="530" 
                y1="229" 
                x2={invNmos_ON ? "530" : "545"} 
                y2={invNmos_ON ? "250" : "244"} 
                stroke={invNmos_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <line x1="530" y1="130" x2="530" y2="190" stroke={finalAndOut === 1 ? "#f59e0b" : "#3b82f6"} strokeWidth="3" />
            <circle cx="530" cy="160" r="4.5" fill={finalAndOut === 1 ? "#f59e0b" : "#3b82f6"} />
            
            <line x1="530" y1="160" x2="650" y2="160" stroke={finalAndOut === 1 ? "#ec4899" : "#1e293b"} strokeWidth="3.5" />
            <circle cx="650" cy="160" r="5" fill={finalAndOut === 1 ? "#ec4899" : "#020617"} stroke="#ec4899" strokeWidth="2" />
            <text x="580" y="150" fill={finalAndOut === 1 ? "#ec4899" : "#94a3b8"} className="text-[10px] font-mono font-black">AND_OUT = {finalAndOut}</text>
          </svg>
        </div>
      );
    }

    if (selectedGate === 'NAND') {
      const pmosA_ON = bpA === 0;
      const pmosB_ON = bpB === 0;
      const nmosA_ON = bpA === 1;
      const nmosB_ON = bpB === 1;
      const nandOutVal = (bpA === 1 && bpB === 1) ? 0 : 1;

      return (
        <div className="w-full flex flex-col items-center">
          <span className="text-[10px] font-mono uppercase text-slate-500 tracking-widest mb-2">
            วงจรรวมระดับซิลิคอน (Silicon-Level CMOS NAND Gate)
          </span>
          <svg className="w-full max-w-[420px] h-[300px]" viewBox="0 0 420 340">
            <line x1="60" y1="20" x2="360" y2="20" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
            <text x="60" y="15" fill="#f59e0b" className="text-[10px] font-mono font-bold">VDD (+5V)</text>
            
            <line x1="60" y1="320" x2="360" y2="320" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
            <text x="60" y="335" fill="#3b82f6" className="text-[10px] font-mono font-bold">GND (0V)</text>
            
            <rect x="70" y="35" width="280" height="265" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" rx="8" />
            
            {/* Input A Stack Node */}
            <g className="cursor-pointer" onClick={() => handleToggleInput('A')}>
              <circle cx="60" cy="90" r="12" fill="#0b0f19" stroke={bpA === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={bpA === 1 ? { filter: 'url(#neon-glow-phys)' } : undefined} />
              <text x="60" y="94" textAnchor="middle" fill={bpA === 1 ? "#06b6d4" : "#94a3b8"} className="text-[11px] font-mono font-black">{bpA}</text>
              <text x="60" y="114" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">IN A</text>
            </g>

            {/* Input B Stack Node */}
            <g className="cursor-pointer" onClick={() => handleToggleInput('B')}>
              <circle cx="60" cy="200" r="12" fill="#0b0f19" stroke={bpB === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={bpB === 1 ? { filter: 'url(#neon-glow-phys)' } : undefined} />
              <text x="60" y="204" textAnchor="middle" fill={bpB === 1 ? "#06b6d4" : "#94a3b8"} className="text-[11px] font-mono font-black">{bpB}</text>
              <text x="60" y="224" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">IN B</text>
            </g>

            {/* Input A Wiring paths to PMOS A & NMOS A */}
            <path d="M 72 90 L 76 90 L 76 68 L 125 68" fill="none" stroke={bpA === 1 ? "#ec4899" : "#1e293b"} strokeWidth="2.5" />
            <path d="M 72 90 L 76 90 L 76 179 L 185 179" fill="none" stroke={bpA === 1 ? "#ec4899" : "#1e293b"} strokeWidth="2.5" />

            {/* Input B Wiring paths to PMOS B & NMOS B */}
            <path d="M 48 200 L 30 200 L 30 50 L 132 50 A 8 8 0 0 1 148 50 L 245 50 L 245 68" fill="none" stroke={bpB === 1 ? "#ec4899" : "#1e293b"} strokeWidth="2.5" />
            <path d="M 72 200 L 76 200 L 76 249 L 185 249" fill="none" stroke={bpB === 1 ? "#ec4899" : "#1e293b"} strokeWidth="2.5" />

            <g className="cursor-pointer" onClick={() => handleToggleInput('A')}>
              <text x="85" y="105" fill="#94a3b8" className="text-[9px] font-mono">Q1 (PMOS A)</text>
              <line x1="140" y1="20" x2="140" y2="70" stroke={pmosA_ON ? "#f59e0b" : "#1e293b"} strokeWidth="2" />
              <line x1="120" y1="90" x2="160" y2="90" stroke={pmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="140" y1="70" x2="140" y2="90" stroke={pmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="140" y1="90" x2="140" y2="120" stroke={pmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <circle cx="140" cy="74" r="3" fill="#0f172a" stroke={bpA === 0 ? "#06b6d4" : "#475569"} strokeWidth="1.5" />
              <line x1="125" y1="68" x2="155" y2="68" stroke={bpA === 0 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line 
                x1="140" 
                y1="77" 
                x2={pmosA_ON ? "140" : "155"} 
                y2={pmosA_ON ? "90" : "84"} 
                stroke={pmosA_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <g className="cursor-pointer" onClick={() => handleToggleInput('B')}>
              <text x="280" y="105" fill="#94a3b8" className="text-[9px] font-mono">Q2 (PMOS B)</text>
              <line x1="260" y1="20" x2="260" y2="70" stroke={pmosB_ON ? "#f59e0b" : "#1e293b"} strokeWidth="2" />
              <line x1="240" y1="90" x2="280" y2="90" stroke={pmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="260" y1="70" x2="260" y2="90" stroke={pmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="260" y1="90" x2="260" y2="120" stroke={pmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <circle cx="260" cy="74" r="3" fill="#0f172a" stroke={bpB === 0 ? "#06b6d4" : "#475569"} strokeWidth="1.5" />
              <line x1="245" y1="68" x2="275" y2="68" stroke={bpB === 0 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line 
                x1="260" 
                y1="77" 
                x2={pmosB_ON ? "260" : "275"} 
                y2={pmosB_ON ? "90" : "84"} 
                stroke={pmosB_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <line x1="140" y1="120" x2="260" y2="120" stroke={nandOutVal === 1 ? "#f59e0b" : "#1e293b"} strokeWidth="2.5" />
            <line x1="200" y1="120" x2="200" y2="155" stroke={nandOutVal === 1 ? "#f59e0b" : "#1e293b"} strokeWidth="2.5" />

            <g className="cursor-pointer" onClick={() => handleToggleInput('A')}>
              <text x="115" y="195" fill="#94a3b8" className="text-[9px] font-mono">Q3 (NMOS A)</text>
              <line x1="200" y1="155" x2="200" y2="175" stroke={nandOutVal === 1 ? "#06b6d4" : (bpA === 1 ? "#3b82f6" : "#1e293b")} strokeWidth="2" />
              <line x1="180" y1="195" x2="220" y2="195" stroke={nmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="200" y1="175" x2="200" y2="195" stroke={nmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="200" y1="195" x2="200" y2="225" stroke={nmosA_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="185" y1="179" x2="215" y2="179" stroke={bpA === 1 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line 
                x1="200" 
                y1="179" 
                x2={nmosA_ON ? "200" : "215"} 
                y2={nmosA_ON ? "195" : "190"} 
                stroke={nmosA_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <g className="cursor-pointer" onClick={() => handleToggleInput('B')}>
              <text x="115" y="265" fill="#94a3b8" className="text-[9px] font-mono">Q4 (NMOS B)</text>
              <line x1="200" y1="225" x2="200" y2="245" stroke={(bpA === 1 && bpB === 1) ? "#3b82f6" : "#1e293b"} strokeWidth="2.5" />
              <line x1="200" y1="245" x2="200" y2="265" stroke={nmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="200" y1="245" x2="200" y2="265" stroke={nmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="200" y1="265" x2="200" y2="295" stroke={nmosB_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="185" y1="249" x2="215" y2="249" stroke={bpB === 1 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="200" y1="295" x2="200" y2="320" stroke="#3b82f6" strokeWidth="2.5" />
              <line 
                x1="200" 
                y1="249" 
                x2={nmosB_ON ? "200" : "215"} 
                y2={nmosB_ON ? "265" : "260"} 
                stroke={nmosB_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <circle cx="200" cy="155" r="4.5" fill={nandOutVal === 1 ? "#f59e0b" : "#3b82f6"} />
            <line x1="200" y1="155" x2="380" y2="155" stroke={nandOutVal === 1 ? "#ec4899" : "#1e293b"} strokeWidth="3.5" />
            <circle cx="380" cy="155" r="5" fill={nandOutVal === 1 ? "#ec4899" : "#020617"} stroke="#ec4899" strokeWidth="2" />
            <text x="245" y="145" fill={nandOutVal === 1 ? "#ec4899" : "#94a3b8"} className="text-[10px] font-mono font-black">NAND_OUT = {nandOutVal}</text>
          </svg>
        </div>
      );
    }

    if (selectedGate === 'NOT') {
      const pmos_ON = bpA === 0;
      const nmos_ON = bpA === 1;
      const finalNotOut = bpA === 0 ? 1 : 0;

      return (
        <div className="w-full flex flex-col items-center">
          <span className="text-[10px] font-mono uppercase text-slate-500 tracking-widest mb-2">
            วงจรรวมระดับซิลิคอน (Silicon-Level CMOS NOT Inverter)
          </span>
          <svg className="w-full max-w-[340px] h-[300px]" viewBox="0 0 340 340">
            <line x1="40" y1="20" x2="300" y2="20" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
            <text x="40" y="15" fill="#f59e0b" className="text-[10px] font-mono font-bold">VDD (+5V)</text>
            
            <line x1="40" y1="320" x2="300" y2="320" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
            <text x="40" y="335" fill="#3b82f6" className="text-[10px] font-mono font-bold">GND (0V)</text>
            
            <rect x="50" y="35" width="240" height="265" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" rx="8" />
            
            <g className="cursor-pointer" onClick={() => handleToggleInput('A')}>
              <text x="70" y="105" fill="#94a3b8" className="text-[9px] font-mono">Q5 (PMOS)</text>
              <line x1="170" y1="20" x2="170" y2="70" stroke={pmos_ON ? "#f59e0b" : "#1e293b"} strokeWidth="2" />
              <line x1="150" y1="90" x2="190" y2="90" stroke={pmos_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="170" y1="70" x2="170" y2="90" stroke={pmos_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="170" y1="90" x2="170" y2="130" stroke={pmos_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <circle cx="170" cy="74" r="3" fill="#0f172a" stroke={bpA === 0 ? "#06b6d4" : "#475569"} strokeWidth="1.5" />
              <line x1="155" y1="68" x2="185" y2="68" stroke={bpA === 0 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              
              {/* Circular Input Node Badge */}
              <circle cx="60" cy="155" r="12" fill="#0b0f19" stroke={bpA === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={bpA === 1 ? { filter: 'url(#neon-glow-phys)' } : undefined} />
              <text x="60" y="159" textAnchor="middle" fill={bpA === 1 ? "#06b6d4" : "#94a3b8"} className="text-[11px] font-mono font-black">{bpA}</text>
              <text x="60" y="177" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">IN A</text>
              
              {/* Wire leading into NOT CMOS gate */}
              <line x1="72" y1="155" x2="110" y2="155" stroke={bpA === 1 ? "#ec4899" : "#1e293b"} strokeWidth="2.5" />
              <path d="M 110,155 L 110,68 L 155,68" fill="none" stroke={bpA === 1 ? "#ec4899" : "#1e293b"} strokeWidth="2" />

              <line 
                x1="170" 
                y1="77" 
                x2={pmos_ON ? "170" : "185"} 
                y2={pmos_ON ? "90" : "84"} 
                stroke={pmos_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <g className="cursor-pointer" onClick={() => handleToggleInput('A')}>
              <text x="70" y="250" fill="#94a3b8" className="text-[9px] font-mono">Q6 (NMOS)</text>
              <line x1="170" y1="190" x2="170" y2="230" stroke={nmos_ON ? "#3b82f6" : "#1e293b"} strokeWidth="2" />
              <line x1="150" y1="250" x2="190" y2="250" stroke={nmos_ON ? "#06b6d4" : "#475569"} strokeWidth="3" />
              <line x1="170" y1="230" x2="170" y2="250" stroke={nmos_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="170" y1="250" x2="170" y2="295" stroke={nmos_ON ? "#06b6d4" : "#475569"} strokeWidth="2" />
              <line x1="155" y1="229" x2="185" y2="229" stroke={bpA === 1 ? "#06b6d4" : "#475569"} strokeWidth="2" />
              
              <path d="M 110,155 L 110,229 L 155,229" fill="none" stroke={bpA === 1 ? "#ec4899" : "#1e293b"} strokeWidth="2" />
              <line x1="170" y1="295" x2="170" y2="320" stroke="#3b82f6" strokeWidth="2.5" />
              <line 
                x1="170" 
                y1="229" 
                x2={nmos_ON ? "170" : "185"} 
                y2={nmos_ON ? "250" : "244"} 
                stroke={nmos_ON ? "#06b6d4" : "#ef4444"} 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
            </g>

            <line x1="170" y1="130" x2="170" y2="190" stroke={finalNotOut === 1 ? "#f59e0b" : "#3b82f6"} strokeWidth="3" />
            <circle cx="170" cy="160" r="4.5" fill={finalNotOut === 1 ? "#f59e0b" : "#3b82f6"} />
            
            <line x1="170" y1="160" x2="290" y2="160" stroke={finalNotOut === 1 ? "#ec4899" : "#1e293b"} strokeWidth="3.5" />
            <circle cx="290" cy="160" r="5" fill={finalNotOut === 1 ? "#ec4899" : "#020617"} stroke="#ec4899" strokeWidth="2" />
            <text x="200" y="150" fill={finalNotOut === 1 ? "#ec4899" : "#94a3b8"} className="text-[10px] font-mono font-black">NOT_OUT = {finalNotOut}</text>
          </svg>
        </div>
      );
    }

    return null;
  };

  // --- COMBINATIONAL LOGIC CIRCUITS CALCULATIONS & HELPERS ---
  const muxA = muxInputs.A;
  const muxB = muxInputs.B;
  const muxSel = muxInputs.Sel;
  const muxNotSel = muxSel === 0 ? 1 : 0;
  const muxAndA = (muxA === 1 && muxNotSel === 1) ? 1 : 0;
  const muxAndB = (muxB === 1 && muxSel === 1) ? 1 : 0;
  const muxOut = (muxAndA === 1 || muxAndB === 1) ? 1 : 0;

  const haA = halfAdderInputs.A;
  const haB = halfAdderInputs.B;
  const haSum = (haA ^ haB) === 1 ? 1 : 0;
  const haCarry = (haA === 1 && haB === 1) ? 1 : 0;

  const faA = fullAdderInputs.A;
  const faB = fullAdderInputs.B;
  const faCin = fullAdderInputs.Cin;
  const faXor1 = (faA ^ faB) === 1 ? 1 : 0;
  const faAnd1 = (faA === 1 && faB === 1) ? 1 : 0;
  const faSum = (faXor1 ^ faCin) === 1 ? 1 : 0;
  const faAnd2 = (faXor1 === 1 && faCin === 1) ? 1 : 0;
  const faCarry = (faAnd1 === 1 || faAnd2 === 1) ? 1 : 0;

  const toggleMuxInput = (key: 'A' | 'B' | 'Sel') => {
    setMuxInputs(prev => ({ ...prev, [key]: prev[key] === 0 ? 1 : 0 }));
  };

  const toggleHalfAdderInput = (key: 'A' | 'B') => {
    setHalfAdderInputs(prev => ({ ...prev, [key]: prev[key] === 0 ? 1 : 0 }));
  };

  const toggleFullAdderInput = (key: 'A' | 'B' | 'Cin') => {
    setFullAdderInputs(prev => ({ ...prev, [key]: prev[key] === 0 ? 1 : 0 }));
  };

  const renderBlueprintVia = (cx: number, cy: number, activeColor = "#334155") => {
    return (
      <g>
        <circle cx={cx} cy={cy} r="4.5" fill="#090a12" stroke={activeColor} strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r="1.5" fill={activeColor} />
      </g>
    );
  };

  const drawBlueprintWire = (d: string, isActive: boolean) => {
    return (
      <g>
        <path
          d={d}
          fill="none"
          stroke="#0f1726"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={d}
          fill="none"
          stroke={isActive ? "#06b6d4" : "#334155"}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={isActive ? "animate-signal" : ""}
          style={isActive ? { filter: 'url(#neon-glow)' } : undefined}
        />
      </g>
    );
  };

  const renderGateBox = (cx: number, cy: number, type: 'AND' | 'OR' | 'NOT' | 'XOR', isActive: boolean) => {
    return (
      <g transform={`translate(${cx}, ${cy})`}>
        <rect
          x="-28"
          y="-20"
          width="56"
          height="40"
          rx="6"
          className={`transition-all duration-300 ${isActive ? 'stroke-cyber-cyan fill-cyber-cyan/10' : 'stroke-slate-800 fill-slate-950/80'}`}
          strokeWidth="1.5"
          style={isActive ? { filter: 'url(#neon-glow)' } : undefined}
        />
        <g transform="translate(0, -6) scale(0.6)">
          {type === 'AND' && (
            <path d="M -20 -15 L 0 -15 A 15 15 0 0 1 0 15 L -20 15 Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" className={isActive ? "text-cyber-cyan" : "text-slate-500"} />
          )}
          {type === 'OR' && (
            <path d="M -25 -15 C -15 -15, 0 -15, 20 0 C 0 15, -15 15, -25 15 C -17 5, -17 -5, -25 -15 Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" className={isActive ? "text-cyber-cyan" : "text-slate-500"} />
          )}
          {type === 'NOT' && (
            <g className={isActive ? "text-cyber-cyan" : "text-slate-500"}>
              <polygon points="-15,-12 10,0 -15,12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
              <circle cx="15" cy="0" r="3" fill="#090a12" stroke="currentColor" strokeWidth="2.5" />
            </g>
          )}
          {type === 'XOR' && (
            <g className={isActive ? "text-cyber-cyan" : "text-slate-500"}>
              <path d="M -30 -15 C -22 -5, -22 5, -30 15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M -24 -15 C -14 -15, 1 -15, 21 0 C 1 15, -14 15, -24 15 C -16 5, -16 -5, -24 -15 Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            </g>
          )}
        </g>
        <text
          x="0"
          y="12"
          textAnchor="middle"
          fill={isActive ? "#06b6d4" : "#475569"}
          fontSize="8"
          fontWeight="bold"
          fontFamily="monospace"
        >
          {type}
        </text>
      </g>
    );
  };

  const renderMuxBlueprint = () => {
    return (
      <div className="w-full flex flex-col items-center">
        <span className="text-[10px] font-mono uppercase text-slate-500 tracking-widest mb-2">
          ผังวงจรรวม Multiplexer (2-to-1 MUX Gate-Level Blueprint)
        </span>
        <svg className="w-full max-w-[540px] h-[280px]" viewBox="0 0 540 280">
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
          <g opacity="0.02">
            {Array.from({ length: 15 }).map((_, i) => (
              <line key={`h-${i}`} x1="0" y1={i * 20} x2="540" y2={i * 20} stroke="#cbd5e1" strokeWidth="1" />
            ))}
            {Array.from({ length: 28 }).map((_, i) => (
              <line key={`v-${i}`} x1={i * 20} y1="0" x2={i * 20} y2="280" stroke="#cbd5e1" strokeWidth="1" />
            ))}
          </g>

          {/* Wires */}
          {/* A -> AND1 input 1 */}
          {drawBlueprintWire("M 80 50 L 252 50", muxA === 1)}
          
          {/* Sel -> NOT input */}
          {drawBlueprintWire("M 80 140 L 132 140", muxSel === 1)}
          
          {/* Sel -> branch to AND2 input 1 */}
          {drawBlueprintWire("M 100 140 L 100 190 L 252 190", muxSel === 1)}

          {/* B -> AND2 input 2 */}
          {drawBlueprintWire("M 80 230 L 252 230", muxB === 1)}

          {/* NOT out -> AND1 input 2 */}
          {drawBlueprintWire("M 188 140 L 210 140 L 210 70 L 252 70", muxNotSel === 1)}

          {/* AND1 out -> OR input 1 */}
          {drawBlueprintWire("M 308 60 L 350 60 L 350 130 L 392 130", muxAndA === 1)}

          {/* AND2 out -> OR input 2 */}
          {drawBlueprintWire("M 308 210 L 350 210 L 350 150 L 392 150", muxAndB === 1)}

          {/* OR out -> Out */}
          {drawBlueprintWire("M 448 140 L 480 140", muxOut === 1)}

          {/* Nodes / Vias */}
          {renderBlueprintVia(100, 140, muxSel === 1 ? "#06b6d4" : "#475569")}
          {renderBlueprintVia(210, 140, muxNotSel === 1 ? "#06b6d4" : "#475569")}

          {/* Gates */}
          {renderGateBox(160, 140, 'NOT', muxNotSel === 1)}
          {renderGateBox(280, 60, 'AND', muxAndA === 1)}
          {renderGateBox(280, 200, 'AND', muxAndB === 1)}
          {renderGateBox(420, 140, 'OR', muxOut === 1)}

          {/* Input Interactive Badges */}
          <g className="cursor-pointer" onClick={() => toggleMuxInput('A')}>
            <circle cx="50" cy="50" r="14" fill="#0b0f19" stroke={muxA === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={muxA === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="50" y="54" textAnchor="middle" fill={muxA === 1 ? "#06b6d4" : "#94a3b8"} className="text-xs font-mono font-black">{muxA}</text>
            <text x="50" y="74" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">IN A</text>
          </g>

          <g className="cursor-pointer" onClick={() => toggleMuxInput('Sel')}>
            <circle cx="50" cy="140" r="14" fill="#0b0f19" stroke={muxSel === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={muxSel === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="50" y="144" textAnchor="middle" fill={muxSel === 1 ? "#06b6d4" : "#94a3b8"} className="text-xs font-mono font-black">{muxSel}</text>
            <text x="50" y="164" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">SEL</text>
          </g>

          <g className="cursor-pointer" onClick={() => toggleMuxInput('B')}>
            <circle cx="50" cy="230" r="14" fill="#0b0f19" stroke={muxB === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={muxB === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="50" y="234" textAnchor="middle" fill={muxB === 1 ? "#06b6d4" : "#94a3b8"} className="text-xs font-mono font-black">{muxB}</text>
            <text x="50" y="254" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">IN B</text>
          </g>

          {/* Output Badge */}
          <g transform="translate(500, 140)">
            <circle cx="0" cy="0" r="16" fill="#0b0f19" stroke={muxOut === 1 ? "#ec4899" : "#3b82f6"} strokeWidth="2" style={muxOut === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="0" y="4" textAnchor="middle" fill={muxOut === 1 ? "#ec4899" : "#94a3b8"} className="text-xs font-mono font-black">{muxOut}</text>
            <text x="0" y="24" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">OUT</text>
          </g>
        </svg>
      </div>
    );
  };

  const renderHalfAdderBlueprint = () => {
    return (
      <div className="w-full flex flex-col items-center">
        <span className="text-[10px] font-mono uppercase text-slate-500 tracking-widest mb-2">
          ผังวงจร Half Adder (ตัวบวกครึ่งลอจิกเกต Blueprint)
        </span>
        <svg className="w-full max-w-[540px] h-[220px]" viewBox="0 0 540 220">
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
          <g opacity="0.02">
            {Array.from({ length: 11 }).map((_, i) => (
              <line key={`h-${i}`} x1="0" y1={i * 20} x2="540" y2={i * 20} stroke="#cbd5e1" strokeWidth="1" />
            ))}
            {Array.from({ length: 28 }).map((_, i) => (
              <line key={`v-${i}`} x1={i * 20} y1="0" x2={i * 20} y2="220" stroke="#cbd5e1" strokeWidth="1" />
            ))}
          </g>

          {/* Wires */}
          {/* A -> XOR input 1 */}
          {drawBlueprintWire("M 80 60 L 232 50", haA === 1)}
          {/* A -> branch to AND input 1 */}
          {drawBlueprintWire("M 100 60 L 100 150 L 232 150", haA === 1)}

          {/* B -> XOR input 2 */}
          {drawBlueprintWire("M 80 160 L 120 160 L 120 70 L 232 70", haB === 1)}
          {/* B -> AND input 2 */}
          {drawBlueprintWire("M 120 160 L 232 170", haB === 1)}

          {/* XOR out -> Sum */}
          {drawBlueprintWire("M 288 60 L 420 60", haSum === 1)}

          {/* AND out -> Carry */}
          {drawBlueprintWire("M 288 160 L 420 160", haCarry === 1)}

          {/* Nodes / Vias */}
          {renderBlueprintVia(100, 60, haA === 1 ? "#06b6d4" : "#475569")}
          {renderBlueprintVia(120, 160, haB === 1 ? "#06b6d4" : "#475569")}

          {/* Gates */}
          {renderGateBox(260, 60, 'XOR', haSum === 1)}
          {renderGateBox(260, 160, 'AND', haCarry === 1)}

          {/* Input Interactive Badges */}
          <g className="cursor-pointer" onClick={() => toggleHalfAdderInput('A')}>
            <circle cx="50" cy="60" r="14" fill="#0b0f19" stroke={haA === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={haA === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="50" y="64" textAnchor="middle" fill={haA === 1 ? "#06b6d4" : "#94a3b8"} className="text-xs font-mono font-black">{haA}</text>
            <text x="50" y="84" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">IN A</text>
          </g>

          <g className="cursor-pointer" onClick={() => toggleHalfAdderInput('B')}>
            <circle cx="50" cy="160" r="14" fill="#0b0f19" stroke={haB === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={haB === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="50" y="164" textAnchor="middle" fill={haB === 1 ? "#06b6d4" : "#94a3b8"} className="text-xs font-mono font-black">{haB}</text>
            <text x="50" y="184" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">IN B</text>
          </g>

          {/* Output Sum & Carry Badges */}
          <g transform="translate(440, 60)">
            <circle cx="0" cy="0" r="16" fill="#0b0f19" stroke={haSum === 1 ? "#ec4899" : "#3b82f6"} strokeWidth="2" style={haSum === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="0" y="4" textAnchor="middle" fill={haSum === 1 ? "#ec4899" : "#94a3b8"} className="text-xs font-mono font-black">{haSum}</text>
            <text x="0" y="24" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">SUM</text>
          </g>

          <g transform="translate(440, 160)">
            <circle cx="0" cy="0" r="16" fill="#0b0f19" stroke={haCarry === 1 ? "#ec4899" : "#3b82f6"} strokeWidth="2" style={haCarry === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="0" y="4" textAnchor="middle" fill={haCarry === 1 ? "#ec4899" : "#94a3b8"} className="text-xs font-mono font-black">{haCarry}</text>
            <text x="0" y="24" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">CARRY</text>
          </g>
        </svg>
      </div>
    );
  };

  const renderFullAdderBlueprint = () => {
    return (
      <div className="w-full flex flex-col items-center">
        <span className="text-[10px] font-mono uppercase text-slate-500 tracking-widest mb-2">
          ผังวงจร Full Adder (ตัวบวกเต็มสร้างจาก Half Adder x2 และ OR Gate Blueprint)
        </span>
        <svg className="w-full max-w-[580px] h-[340px]" viewBox="0 0 580 340">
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
          <g opacity="0.02">
            {Array.from({ length: 17 }).map((_, i) => (
              <line key={`h-${i}`} x1="0" y1={i * 20} x2="580" y2={i * 20} stroke="#cbd5e1" strokeWidth="1" />
            ))}
            {Array.from({ length: 30 }).map((_, i) => (
              <line key={`v-${i}`} x1={i * 20} y1="0" x2={i * 20} y2="340" stroke="#cbd5e1" strokeWidth="1" />
            ))}
          </g>

          {/* Group 1: Half Adder 1 border box */}
          <rect x="120" y="30" width="130" height="170" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" rx="8" />
          <text x="130" y="44" fill="#64748b" className="text-[8px] font-mono font-bold">HALF ADDER 1</text>

          {/* Group 2: Half Adder 2 border box */}
          <rect x="300" y="70" width="130" height="170" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" rx="8" />
          <text x="310" y="84" fill="#64748b" className="text-[8px] font-mono font-bold">HALF ADDER 2</text>

          {/* Wires */}
          {/* A -> XOR1 input 1 */}
          {drawBlueprintWire("M 70 50 L 152 60", faA === 1)}
          {/* A -> branch to AND1 input 1 */}
          {drawBlueprintWire("M 100 50 L 100 140 L 152 140", faA === 1)}

          {/* B -> XOR1 input 2 */}
          {drawBlueprintWire("M 70 130 L 110 130 L 110 80 L 152 80", faB === 1)}
          {/* B -> branch to AND1 input 2 */}
          {drawBlueprintWire("M 110 130 L 152 160", faB === 1)}

          {/* XOR1 out -> XOR2 input 1 */}
          {drawBlueprintWire("M 208 70 L 250 70 L 250 100 L 332 100", faXor1 === 1)}
          {/* XOR1 out -> branch to AND2 input 1 */}
          {drawBlueprintWire("M 250 70 L 280 70 L 280 200 L 332 200", faXor1 === 1)}

          {/* Cin -> XOR2 input 2 */}
          {drawBlueprintWire("M 70 250 L 260 250 L 260 120 L 332 120", faCin === 1)}
          {/* Cin -> branch to AND2 input 2 */}
          {drawBlueprintWire("M 260 250 L 332 220", faCin === 1)}

          {/* AND1 out -> OR input 1 */}
          {drawBlueprintWire("M 208 150 L 440 150 L 440 220 L 452 220", faAnd1 === 1)}

          {/* XOR2 out -> Sum */}
          {drawBlueprintWire("M 388 110 L 500 110", faSum === 1)}

          {/* AND2 out -> OR input 2 */}
          {drawBlueprintWire("M 388 210 L 430 210 L 430 240 L 452 240", faAnd2 === 1)}

          {/* OR out -> Carry */}
          {drawBlueprintWire("M 508 230 L 500 230", faCarry === 1)}

          {/* Nodes / Vias */}
          {renderBlueprintVia(100, 50, faA === 1 ? "#06b6d4" : "#475569")}
          {renderBlueprintVia(110, 130, faB === 1 ? "#06b6d4" : "#475569")}
          {renderBlueprintVia(250, 70, faXor1 === 1 ? "#06b6d4" : "#475569")}
          {renderBlueprintVia(260, 250, faCin === 1 ? "#06b6d4" : "#475569")}

          {/* Gates */}
          {renderGateBox(180, 70, 'XOR', faXor1 === 1)}
          {renderGateBox(180, 150, 'AND', faAnd1 === 1)}
          {renderGateBox(360, 110, 'XOR', faSum === 1)}
          {renderGateBox(360, 210, 'AND', faAnd2 === 1)}
          {renderGateBox(480, 230, 'OR', faCarry === 1)}

          {/* Input Interactive Badges */}
          <g className="cursor-pointer" onClick={() => toggleFullAdderInput('A')}>
            <circle cx="40" cy="50" r="14" fill="#0b0f19" stroke={faA === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={faA === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="40" y="54" textAnchor="middle" fill={faA === 1 ? "#06b6d4" : "#94a3b8"} className="text-xs font-mono font-black">{faA}</text>
            <text x="40" y="74" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">IN A</text>
          </g>

          <g className="cursor-pointer" onClick={() => toggleFullAdderInput('B')}>
            <circle cx="40" cy="130" r="14" fill="#0b0f19" stroke={faB === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={faB === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="40" y="134" textAnchor="middle" fill={faB === 1 ? "#06b6d4" : "#94a3b8"} className="text-xs font-mono font-black">{faB}</text>
            <text x="40" y="154" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">IN B</text>
          </g>

          <g className="cursor-pointer" onClick={() => toggleFullAdderInput('Cin')}>
            <circle cx="40" cy="250" r="14" fill="#0b0f19" stroke={faCin === 1 ? "#06b6d4" : "#475569"} strokeWidth="1.5" style={faCin === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="40" y="254" textAnchor="middle" fill={faCin === 1 ? "#06b6d4" : "#94a3b8"} className="text-xs font-mono font-black">{faCin}</text>
            <text x="40" y="274" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">C_IN</text>
          </g>

          {/* Output Sum & Carry Badges */}
          <g transform="translate(520, 110)">
            <circle cx="0" cy="0" r="16" fill="#0b0f19" stroke={faSum === 1 ? "#ec4899" : "#3b82f6"} strokeWidth="2" style={faSum === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="0" y="4" textAnchor="middle" fill={faSum === 1 ? "#ec4899" : "#94a3b8"} className="text-xs font-mono font-black">{faSum}</text>
            <text x="0" y="24" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">SUM</text>
          </g>

          <g transform="translate(520, 230)">
            <circle cx="0" cy="0" r="16" fill="#0b0f19" stroke={faCarry === 1 ? "#ec4899" : "#3b82f6"} strokeWidth="2" style={faCarry === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
            <text x="0" y="4" textAnchor="middle" fill={faCarry === 1 ? "#ec4899" : "#94a3b8"} className="text-xs font-mono font-black">{faCarry}</text>
            <text x="0" y="24" textAnchor="middle" fill="#64748b" className="text-[8px] font-mono font-bold">C_OUT</text>
          </g>
        </svg>
      </div>
    );
  };

  const renderCombinationalTruthTable = () => {
    switch (selectedCircuit) {
      case 'MUX':
        const muxRows = [
          { a: 0, b: 0, sel: 0, out: 0 },
          { a: 0, b: 1, sel: 0, out: 0 },
          { a: 1, b: 0, sel: 0, out: 1 },
          { a: 1, b: 1, sel: 0, out: 1 },
          { a: 0, b: 0, sel: 1, out: 0 },
          { a: 0, b: 1, sel: 1, out: 1 },
          { a: 1, b: 0, sel: 1, out: 0 },
          { a: 1, b: 1, sel: 1, out: 1 },
        ];
        return (
          <div className="bg-slate-950/60 rounded-xl border border-slate-900 overflow-hidden font-mono text-xs">
            <div className="grid grid-cols-4 bg-cyber-slate/30 p-2 text-slate-500 text-center font-bold border-b border-slate-900">
              <span>A</span>
              <span>B</span>
              <span>Sel</span>
              <span className="text-cyber-pink">OUT</span>
            </div>
            {muxRows.map((row, idx) => {
              const isCurrentRow = muxInputs.A === row.a && muxInputs.B === row.b && muxInputs.Sel === row.sel;
              return (
                <div
         {/* 🔬 NEW SECTION: NAND Transistor Physics Sandbox */}
      <NandTransistorSandbox />r-slate-800 w-full">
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
            {/* {(() => {
              const activeA = nandPhysA === 1;
              const activeB = nandPhysB === 1;
              const isOut5 = (!activeA || !activeB);
              
              return (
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
                  
                  <span className="text-[10px] text-slate-500 font-sans mt-3 border-t border-slate-900 pt-2 block">
                    📌 **เคล็ดลับผู้เริ่มเรียน:** นี่คือเหตุผลที่ **NAND Gate** ได้คำตอบเป็น 1 (5V) เกือบทุกกรณี และจะดับเป็น 0 (0V) เฉพาะเมื่อป้อนบิตกระแสไฟฟ้า 1 (5V) เข้ามาพร้อมกันเท่านั้น!
                  </span>
                </div>
              );
            })()} */}

          </div>

        </div>

      </div>
      
      {/* Top selection tabs for gates */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 bg-cyber-slate/20 p-3 rounded-2xl border border-cyber-border/40">
        {Object.keys(gates).map(gateName => {
          const isSelected = selectedGate === gateName;
          return (
            <button
              key={gateName}
              onClick={() => handleGateSelect(gateName)}
              className={`flex flex-col items-center justify-center p-3.5 rounded-xl border transition-all duration-300 cursor-pointer ${
                isSelected
                  ? "bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan shadow-neon-cyan/10 animate-pulse-subtle"
                  : "bg-cyber-slate/10 border-cyber-border/40 text-slate-400 hover:text-slate-200 hover:bg-cyber-slate/30"
              }`}
            >
              <div className={`mb-2 transition-all duration-300 ${
                isSelected
                  ? 'scale-110 filter drop-shadow-[0_0_6px_rgba(6,182,212,0.6)] text-cyber-cyan'
                  : 'text-slate-500 hover:text-slate-300'
              }`}>
                {renderGateSymbol(gateName, "w-14 h-8")}
              </div>
              <span className={`text-xs md:text-sm font-black font-mono tracking-wider transition-colors duration-300 ${
                isSelected ? 'text-white' : 'text-slate-400'
              }`}>
                {gateName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid: Simulator Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Visual Circuit Simulator Box */}
        <div className="lg:col-span-8 glass-panel p-6 rounded-2xl border border-cyber-border/60 flex flex-col items-center justify-center relative min-h-[360px] overflow-hidden">
          
          {/* Glowing backgound orbs */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-cyber-cyan/5 blur-3xl -z-10" />
          
          <h3 className="absolute top-4 left-4 text-xs font-mono uppercase text-slate-500 tracking-wider">
            วงจรไฟฟ้าเสมือนจริง (Interactive Circuit Board)
          </h3>

          {showBlueprint && (
            <button
              onClick={() => setShowBlueprint(false)}
              className="absolute top-4 right-4 bg-cyber-pink/20 hover:bg-cyber-pink/35 text-cyber-pink border border-cyber-pink/40 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all duration-300 cursor-pointer flex items-center gap-1.5 z-20"
            >
              <span>✖ ปิดพิมพ์เขียว (CLOSE)</span>
            </button>
          )}

          {/* Interactive Circuit Schematic Graph */}
          <div className={`w-full flex items-center justify-between gap-4 mt-8 mb-6 py-6 transition-all duration-500 ${showBlueprint ? 'max-w-4xl overflow-x-auto overflow-y-hidden pb-4' : 'max-w-lg'}`}>
            
            {/* Input Node Column */}
            <div className="flex flex-col gap-8 shrink-0">
              {currentGate.inputs.map(input => (
                <div key={input} className="flex items-center gap-3 bg-cyber-bg/50 border border-cyber-border/50 p-2.5 rounded-xl px-4 select-none">
                  <div className="flex flex-col items-center">
                    <span className="text-[10px] text-slate-500 font-mono">INPUT</span>
                    <span className="text-sm font-extrabold text-white font-mono">{input}</span>
                  </div>
                  
                  <button
                    onClick={() => handleToggleInput(input)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-mono font-black text-lg border transition-all duration-300 cursor-pointer ${
                      inputVals[input] === 1
                        ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan shadow-neon-cyan/20 scale-105'
                        : 'bg-cyber-slate/40 border-slate-700 text-slate-500 hover:border-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {inputVals[input]}
                  </button>
                </div>
              ))}
            </div>

            {/* Connecting Cables Layout (SVG Wires) */}
            {!showBlueprint && (
              <div className="flex-1 h-32 relative hidden sm:block">
                {/* Visual rendering of wires between inputs and the gate body */}
                {selectedGate === 'NOT' ? (
                  <svg className="w-full h-full absolute inset-0 text-slate-700 overflow-visible" viewBox="0 0 200 100">
                    <path d="M -28 50 L 200 50" fill="none" stroke={inputVals.A === 1 ? "#06b6d4" : "currentColor"} strokeWidth="2.5" className={inputVals.A === 1 ? "animate-signal" : ""} style={inputVals.A === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
                    <circle cx="-28" cy="50" r="3.5" fill={inputVals.A === 1 ? "#06b6d4" : "#475569"} style={inputVals.A === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
                  </svg>
                ) : (
                  <svg className="w-full h-full absolute inset-0 text-slate-700 overflow-visible" viewBox="0 0 200 100">
                    <path d="M -28 20 L 100 20 L 100 38 L 200 38" fill="none" stroke={inputVals.A === 1 ? "#06b6d4" : "currentColor"} strokeWidth="2.5" className={inputVals.A === 1 ? "animate-signal" : ""} style={inputVals.A === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
                    <path d="M -28 80 L 100 80 L 100 62 L 200 62" fill="none" stroke={inputVals.B === 1 ? "#06b6d4" : "currentColor"} strokeWidth="2.5" className={inputVals.B === 1 ? "animate-signal" : ""} style={inputVals.B === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
                    <circle cx="-28" cy="20" r="3.5" fill={inputVals.A === 1 ? "#06b6d4" : "#475569"} style={inputVals.A === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
                    <circle cx="-28" cy="80" r="3.5" fill={inputVals.B === 1 ? "#06b6d4" : "#475569"} style={inputVals.B === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
                  </svg>
                )}
              </div>
            )}

            {/* Core Component Block (The Gate Box or CMOS Transistors) */}
            <div className="flex-1 flex justify-center items-center shrink-0">
              {showBlueprint ? (
                renderBlueprintSVG()
              ) : (
                <div className={`p-8 bg-cyber-bg/95 rounded-2xl border flex flex-col items-center justify-center min-w-[170px] relative transition-all duration-300 ${
                  gateOutput === 1 
                    ? 'border-cyber-cyan shadow-neon-cyan/15 bg-cyber-cyan/5 scale-105' 
                    : 'border-slate-800'
                }`}>
                  
                  <div className={`absolute -top-1.5 right-4 w-3 h-3 rounded-full ${
                    gateOutput === 1 ? 'bg-cyber-cyan animate-ping' : 'bg-slate-800'
                  }`} />

                  <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase mb-1">
                    {selectedGate} Gate Body
                  </span>
                  
                  <div className={`mb-3 ${gateOutput === 1 ? 'text-cyber-cyan' : 'text-slate-500'}`}>
                    {renderGateSymbol(selectedGate, "w-20 h-12")}
                  </div>

                  <span className="text-[10px] text-slate-500 font-mono">HDL: Built-in</span>
                </div>
              )}
            </div>

            {/* Connecting Cables to Output Node */}
            {!showBlueprint && (
              <div className="flex-1 h-32 relative hidden sm:block">
                <svg className="w-full h-full absolute inset-0 text-slate-700" viewBox="0 0 200 100">
                  <path d="M 0 50 L 200 50" fill="none" stroke={gateOutput === 1 ? "#ec4899" : "currentColor"} strokeWidth="3" className={gateOutput === 1 ? "animate-signal" : ""} style={gateOutput === 1 ? { filter: 'url(#neon-glow)' } : undefined} />
                </svg>
              </div>
            )}

            {/* Output Node Column */}
            <div className="flex flex-col items-center gap-1 select-none shrink-0">
              <span className="text-[9px] text-slate-500 font-mono">OUTPUT</span>
              <div className={`w-16 h-16 rounded-2xl border flex flex-col justify-center items-center font-mono font-black text-xl transition-all duration-300 ${
                gateOutput === 1 
                  ? 'bg-cyber-pink/10 border-cyber-pink text-cyber-pink shadow-neon-pink/15 scale-110' 
                  : 'bg-cyber-slate/40 border-slate-800 text-slate-600'
              }`}>
                <span>{gateOutput}</span>
                <span className="text-[8px] opacity-80 mt-0.5">{gateOutput === 1 ? "HIGH" : "LOW"}</span>
              </div>
              <span className="text-[9px] text-slate-500 font-mono mt-0.5">OUT</span>
            </div>

          </div>

          {/* Blueprint Toggle Button */}
          {!showBlueprint && (selectedGate === 'AND' || selectedGate === 'NAND' || selectedGate === 'NOT') && (
            <button
              onClick={() => setShowBlueprint(true)}
              className="mt-2 text-xs font-semibold cursor-pointer px-4 py-2 rounded-xl border border-cyber-cyan/40 bg-cyber-cyan/15 text-cyber-cyan hover:bg-cyber-cyan/25 transition-all duration-300 flex items-center gap-1.5 animate-pulse-subtle"
            >
              <span>🔌 เปิดพิมพ์เขียววงจรทรานซิสเตอร์ (Show Transistor Blueprint)</span>
            </button>
          )}

          {/* XNOR Tutorial success banner */}
          {selectedGate === 'XNOR' && isSuccess && (
            <div className="absolute inset-0 bg-[#020617]/95 flex flex-col justify-center items-center text-center p-6 z-30 animate-fadeIn">
              <CheckCircle2 className="w-16 h-16 text-cyber-green mb-3 filter drop-shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-bounce" />
              <h4 className="text-base font-bold text-white mb-1">🎉 ภารกิจ XNOR คู่แท้สำเร็จ!</h4>
              <p className="text-xs text-slate-400 max-w-[340px] leading-relaxed">
                คุณเปิดสัญญาณอินพุต A เป็น 1 และอินพุต B เป็น 1 ทำให้วงจรตรวจพบค่าที่เหมือนกัน ส่งสัญญาณเอาต์พุตออกไปเป็น HIGH (1) ศีลเสมอกันสมบูรณ์แบบ!
              </p>
              <button
                onClick={() => setIsSuccess(false)}
                className="mt-4 px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold font-sans transition-all active:scale-95 cursor-pointer"
              >
                ทดลองเล่นใหม่ (Try again)
              </button>
            </div>
          )}

        </div>

        {/* Sidebar parameters & truth tables */}
        <div className="lg:col-span-4 flex flex-col gap-6 w-full">
          
          {/* Detailed explanations for selected Gate */}
          <div className="glass-panel p-5 rounded-2xl border border-cyber-border flex flex-col">
            <span className="text-[10px] text-cyber-cyan font-mono tracking-widest uppercase block mb-1">
              คำอธิบายประตูคำนวณ (SPEC DETAILS)
            </span>
            <h3 className="text-lg font-black text-white tracking-wide font-sans mb-2">
              {currentGate.name}
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans mb-4">
              {currentGate.desc}
            </p>
            
            <div className="border-t border-slate-800/80 pt-4 flex flex-col">
              <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase mb-2">
                ตารางความจริง (Truth Table)
              </span>
              
              <div className="bg-slate-950/60 rounded-xl border border-slate-900 overflow-hidden font-mono text-xs">
                <div className="grid grid-cols-3 bg-cyber-slate/30 p-2 text-slate-500 text-center font-bold border-b border-slate-900">
                  {currentGate.inputs.map(i => (
                    <span key={i}>{i}</span>
                  ))}
                  <span className="text-cyber-pink">OUT</span>
                </div>
                
                {currentGate.truthTable.map((row, idx) => {
                  const isCurrentRow = activeInputValues.every((val, i) => val === row.inputs[i]);
                  return (
                    <motion.div
                      key={idx}
                      className={`grid grid-cols-3 p-2 text-center transition-all ${
                        isCurrentRow 
                          ? 'bg-cyber-cyan/15 text-cyber-cyan font-bold scale-[1.02] relative' 
                          : 'text-slate-400'
                      }`}
                    >
                      {isCurrentRow && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyber-cyan" />
                      )}
                      {row.inputs.map((val, i) => (
                        <span key={i}>{val}</span>
                      ))}
                      <span>{row.output}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* HDL Specs Code display */}
          {/* <div className="glass-panel p-5 rounded-2xl border border-cyber-border flex flex-col">
            <h4 className="text-xs font-mono uppercase text-slate-400 tracking-widest mb-2.5">
              โค้ดออกแบบชิปจริง (HDL Syntax)
            </h4>
            <pre className="p-3 bg-cyber-bg/85 rounded-xl border border-cyber-border/60 text-slate-300 font-mono text-[10px] md:text-xs overflow-x-auto whitespace-pre leading-relaxed select-text">
              {currentGate.hdlCode}
            </pre>
          </div> */}
        </div>

      </div>

      {/* Visual Dictionary Section */}
      <div className="glass-panel p-6 rounded-2xl border border-cyber-border/50 flex flex-col gap-4 mt-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-cyber-border/30 pb-3">
          <div>
            <h3 className="text-lg font-black text-white tracking-wide font-sans flex items-center gap-2">
              <span>🔬 เจาะลึกรูปทรงของสัญลักษณ์เกต (IEEE Logic Gate Symbols Visual Guide)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              เคล็ดลับการจำสัญลักษณ์เกตแต่ละตัว เพื่อให้น้องๆ นำไปใช้สอบและออกแบบวงจรจริงได้อย่างมั่นใจ!
            </p>
          </div>
          <span className="text-[10px] font-mono bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/30 px-2.5 py-1 rounded-full uppercase tracking-wider self-start md:self-center">
            Standard IEEE-1991
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          
          {/* NAND Card */}
          <div className={`p-4 rounded-xl border transition-all duration-300 ${selectedGate === 'NAND' ? 'bg-cyber-cyan/5 border-cyber-cyan/50 shadow-neon-cyan/5 scale-[1.01]' : 'bg-cyber-slate/20 border-cyber-border/30 opacity-70 hover:opacity-100'}`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={selectedGate === 'NAND' ? 'text-cyber-cyan filter drop-shadow-[0_0_4px_currentColor]' : 'text-slate-400'}>
                {renderGateSymbol('NAND', 'w-14 h-8')}
              </div>
              <h4 className="font-mono font-bold text-white text-sm">NAND Gate</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              <strong className="text-cyber-cyan font-semibold">ลักษณะ:</strong> เป็นรูปตัว <strong className="font-mono text-xs text-white">D</strong> ที่มี <strong className="text-cyber-pink font-semibold">ฟองสบู่ (Inverter Bubble)</strong> เล็กๆ อยู่ที่ปลายขาเอาต์พุต
            </p>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-sans">
              💡 <span className="underline decoration-cyber-cyan/40">ทริคช่วยจำ:</span> ตัว <strong className="font-mono text-xs text-white">D</strong> มาจาก AND (และ) + วงกลมฟองสบู่คือ NOT (กลับค่า) จึงมีความหมายตรงกันข้ามกับเกต AND เสมอ!
            </p>
          </div>

          {/* NOT Card */}
          <div className={`p-4 rounded-xl border transition-all duration-300 ${selectedGate === 'NOT' ? 'bg-cyber-cyan/5 border-cyber-cyan/50 shadow-neon-cyan/5 scale-[1.01]' : 'bg-cyber-slate/20 border-cyber-border/30 opacity-70 hover:opacity-100'}`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={selectedGate === 'NOT' ? 'text-cyber-cyan filter drop-shadow-[0_0_4px_currentColor]' : 'text-slate-400'}>
                {renderGateSymbol('NOT', 'w-14 h-8')}
              </div>
              <h4 className="font-mono font-bold text-white text-sm">NOT Gate (Inverter)</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              <strong className="text-cyber-cyan font-semibold">ลักษณะ:</strong> รูป <strong className="font-mono text-xs text-white">สามเหลี่ยม (Triangle)</strong> ชี้ไปทางขวา พร้อม <strong className="text-cyber-pink font-semibold">ฟองสบู่กลับค่า</strong> ที่ปลายสุด
            </p>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-sans">
              💡 <span className="underline decoration-cyber-cyan/40">ทริคช่วยจำ:</span> สามเหลี่ยมเหมือนหัวลูกศรบีบให้กระแสเปลี่ยนทิศ และถูกแปลงค่าที่ฟองสบู่กลมๆ บิดจาก 0 เป็น 1 หรือ 1 เป็น 0 ทันที
            </p>
          </div>

          {/* AND Card */}
          <div className={`p-4 rounded-xl border transition-all duration-300 ${selectedGate === 'AND' ? 'bg-cyber-cyan/5 border-cyber-cyan/50 shadow-neon-cyan/5 scale-[1.01]' : 'bg-cyber-slate/20 border-cyber-border/30 opacity-70 hover:opacity-100'}`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={selectedGate === 'AND' ? 'text-cyber-cyan filter drop-shadow-[0_0_4px_currentColor]' : 'text-slate-400'}>
                {renderGateSymbol('AND', 'w-14 h-8')}
              </div>
              <h4 className="font-mono font-bold text-white text-sm">AND Gate</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              <strong className="text-cyber-cyan font-semibold">ลักษณะ:</strong> เป็นรูปทรงกระสุนหัวมน หรือรูปตัว <strong className="font-mono text-xs text-white">D (D-Shape)</strong> ท้ายตรง หน้าโค้งมน ไม่มีฟองสบู่
            </p>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-sans">
              💡 <span className="underline decoration-cyber-cyan/40">ทริคช่วยจำ:</span> ตัวอักษรตัวสุดท้ายของคำว่า A<u>ND</u> คือตัว <strong className="font-mono text-xs text-white">D</strong> ดังนั้นลักษณะสัญลักษณ์ของเกต AND จึงเป็นรูปตัว <strong className="font-mono text-xs text-white">D</strong>
            </p>
          </div>

          {/* OR Card */}
          <div className={`p-4 rounded-xl border transition-all duration-300 ${selectedGate === 'OR' ? 'bg-cyber-cyan/5 border-cyber-cyan/50 shadow-neon-cyan/5 scale-[1.01]' : 'bg-cyber-slate/20 border-cyber-border/30 opacity-70 hover:opacity-100'}`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={selectedGate === 'OR' ? 'text-cyber-cyan filter drop-shadow-[0_0_4px_currentColor]' : 'text-slate-400'}>
                {renderGateSymbol('OR', 'w-14 h-8')}
              </div>
              <h4 className="font-mono font-bold text-white text-sm">OR Gate</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              <strong className="text-cyber-cyan font-semibold">ลักษณะ:</strong> ปีกโค้งเว้าเข้าที่ฝั่งอินพุตด้านซ้าย ปลายแหลมเหมือน <strong className="font-mono text-xs text-white">รูปใบไม้ หรือหัวหอกแหลม</strong>
            </p>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-sans">
              💡 <span className="underline decoration-cyber-cyan/40">ทริคช่วยจำ:</span> ฝั่งอินพุตเว้าลึกเปรียบเหมือนมีอ้อมแขนเปิดรับความจริงได้กว้างขึ้น (แค่มีอินพุตตัวใดตัวหนึ่งเข้ามาเป็น 1 ก็เปิดไฟผ่านได้แล้ว!)
            </p>
          </div>

          {/* XOR Card */}
          <div className={`p-4 rounded-xl border transition-all duration-300 ${selectedGate === 'XOR' ? 'bg-cyber-cyan/5 border-cyber-cyan/50 shadow-neon-cyan/5 scale-[1.01]' : 'bg-cyber-slate/20 border-cyber-border/30 opacity-70 hover:opacity-100'}`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={selectedGate === 'XOR' ? 'text-cyber-cyan filter drop-shadow-[0_0_4px_currentColor]' : 'text-slate-400'}>
                {renderGateSymbol('XOR', 'w-14 h-8')}
              </div>
              <h4 className="font-mono font-bold text-white text-sm">XOR Gate (Exclusive OR)</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              <strong className="text-cyber-cyan font-semibold">ลักษณะ:</strong> นำรูปทรงของ OR Gate มาเพิ่มเติม <strong className="text-cyber-pink font-semibold">เส้นโค้งพิเศษซ้อนที่ด้านหลัง</strong> ปลายแหลมคงเดิม
            </p>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-sans">
              💡 <span className="underline decoration-cyber-cyan/40">ทริคช่วยจำ:</span> เส้นโค้งซ้อนอีกชั้นสื่อถึง "ขอบเขตเฉพาะเจาะจง (Exclusive)" ว่าต้องห้ามมีอินพุตที่ซ้ำหรือเท่ากันเด็ดขาด ถึงจะส่งผลบิตผลลัพธ์เป็น 1
            </p>
          </div>

          {/* XNOR Card */}
          <div className={`p-4 rounded-xl border transition-all duration-300 ${selectedGate === 'XNOR' ? 'bg-cyber-cyan/5 border-cyber-cyan/50 shadow-neon-cyan/5 scale-[1.01]' : 'bg-cyber-slate/20 border-cyber-border/30 opacity-70 hover:opacity-100'}`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={selectedGate === 'XNOR' ? 'text-cyber-cyan filter drop-shadow-[0_0_4px_currentColor]' : 'text-slate-400'}>
                {renderGateSymbol('XNOR', 'w-14 h-8')}
              </div>
              <h4 className="font-mono font-bold text-white text-sm">XNOR Gate</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              <strong className="text-cyber-cyan font-semibold">ลักษณะ:</strong> นำรูปทรงของ XOR Gate มาเพิ่มเติม <strong className="text-cyber-pink font-semibold">ฟองสบู่ (Inverter Bubble)</strong> เล็กๆ อยู่ที่ปลายขาเอาต์พุต
            </p>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-sans">
              💡 <span className="underline decoration-cyber-cyan/40">ทริคช่วยจำ:</span> เส้นโค้งซ้อนอีกชั้นบวกฟองสบู่กลมๆ คือ XOR ที่กลับด้าน (Equivalence Detector) มันจะส่องสว่างส่งไฟเป็น 1 เมื่อได้รับสัญญาณอินพุตที่เท่ากันเสมอกัน!
            </p>
          </div>

        </div>
      </div>

      {/* 🧠 SECTION: Combinational Logic Circuits */}
      <div className="glass-panel p-6 rounded-2xl border border-cyber-border/60 flex flex-col gap-5 relative overflow-hidden mt-4">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyber-cyan/5 rounded-full blur-3xl -z-10" />

        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-black text-white tracking-wide font-sans flex items-center gap-2">
              <span className="text-cyber-cyan">🧠</span>
              <span>วงจรลอจิกแบบผสม (Combinational Logic Circuits Sandbox)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              เรียนรู้การนำประตูตรรกะพื้นฐานมาต่อยอดผสมผสานกันเป็นวงจรคำนวณและเลือกสัญญาณ เช่น Multiplexer (MUX), Half Adder และ Full Adder
            </p>
          </div>
          <span className="text-[10px] font-mono bg-cyber-cyan/15 text-cyber-cyan border border-cyber-cyan/30 px-3 py-1 rounded-full uppercase tracking-wider hidden sm:inline-block">
            Gate-Level Synthesis
          </span>
        </div>

        {/* Tabs for combinational circuits */}
        <div className="grid grid-cols-3 gap-2 bg-cyber-slate/10 p-2 rounded-xl border border-cyber-border/20">
          {[
            { id: 'MUX', name: 'Multiplexer (MUX)', desc: 'ตัวเลือกสัญญาณ' },
            { id: 'HALF_ADDER', name: 'Half Adder', desc: 'ตัวบวกครึ่ง' },
            { id: 'FULL_ADDER', name: 'Full Adder', desc: 'ตัวบวกเต็ม' }
          ].map(circuit => {
            const isSelected = selectedCircuit === circuit.id;
            return (
              <button
                key={circuit.id}
                onClick={() => setSelectedCircuit(circuit.id as any)}
                className={`flex flex-col items-center justify-center p-2 rounded-lg border transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan shadow-neon-cyan/5 scale-[1.01]"
                    : "bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-cyber-slate/10"
                }`}
              >
                <span className={`text-xs font-black font-mono tracking-wider ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                  {circuit.name}
                </span>
                <span className="text-[9px] opacity-75 font-sans hidden md:inline">{circuit.desc}</span>
              </button>
            );
          })}
        </div>

        {/* Sandbox Board containing Blueprint & Side Controllers */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Interactive Blueprint Canvas */}
          <div className="lg:col-span-8 bg-cyber-bg/40 border border-slate-800/80 rounded-2xl p-4 flex items-center justify-center relative min-h-[300px]">
            {selectedCircuit === 'MUX' && renderMuxBlueprint()}
            {selectedCircuit === 'HALF_ADDER' && renderHalfAdderBlueprint()}
            {selectedCircuit === 'FULL_ADDER' && renderFullAdderBlueprint()}

            <TipCard className="absolute bottom-2 left-2 z-10 max-w-[320px]">
              <span className="text-cyber-cyan font-semibold">การคลิกโต้ตอบ:</span> กดปุ่มสัญลักษณ์อินพุตทรงกลมบนภาพพิมพ์เขียวเพื่อทดสอบเปลี่ยนสัญญาณบิตและสังเกตการไหลของแสงได้ทันที!
            </TipCard>
          </div>

          {/* Sidebar Controls and dynamic Truth Table */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            
            {/* Input Switches Panel */}
            <div className="bg-cyber-bg/50 p-4 rounded-xl flex flex-col gap-3 border border-cyber-border/40">
              <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase block">แผงทดลองป้อนข้อมูล (Input Switches)</span>
              
              {selectedCircuit === 'MUX' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex justify-between items-center bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="text-xs text-slate-300 font-mono">INPUT A</span>
                    <button
                      onClick={() => toggleMuxInput('A')}
                      className={`px-3 py-1 cursor-pointer font-mono font-bold text-xs rounded border transition-all ${
                        muxA === 1 ? 'bg-cyber-cyan text-white border-cyber-cyan' : 'bg-transparent text-slate-500 border-slate-800'
                      }`}
                    >
                      {muxA}
                    </button>
                  </div>
                  <div className="flex justify-between items-center bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="text-xs text-slate-300 font-mono">INPUT B</span>
                    <button
                      onClick={() => toggleMuxInput('B')}
                      className={`px-3 py-1 cursor-pointer font-mono font-bold text-xs rounded border transition-all ${
                        muxB === 1 ? 'bg-cyber-cyan text-white border-cyber-cyan' : 'bg-transparent text-slate-500 border-slate-800'
                      }`}
                    >
                      {muxB}
                    </button>
                  </div>
                  <div className="flex justify-between items-center bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="text-xs text-slate-300 font-mono">SELECTOR (Sel)</span>
                    <button
                      onClick={() => toggleMuxInput('Sel')}
                      className={`px-3 py-1 cursor-pointer font-mono font-bold text-xs rounded border transition-all ${
                        muxSel === 1 ? 'bg-cyber-cyan text-white border-cyber-cyan' : 'bg-transparent text-slate-500 border-slate-800'
                      }`}
                    >
                      {muxSel}
                    </button>
                  </div>
                </div>
              )}

              {selectedCircuit === 'HALF_ADDER' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex justify-between items-center bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="text-xs text-slate-300 font-mono">INPUT A</span>
                    <button
                      onClick={() => toggleHalfAdderInput('A')}
                      className={`px-3 py-1 cursor-pointer font-mono font-bold text-xs rounded border transition-all ${
                        haA === 1 ? 'bg-cyber-cyan text-white border-cyber-cyan' : 'bg-transparent text-slate-500 border-slate-800'
                      }`}
                    >
                      {haA}
                    </button>
                  </div>
                  <div className="flex justify-between items-center bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="text-xs text-slate-300 font-mono">INPUT B</span>
                    <button
                      onClick={() => toggleHalfAdderInput('B')}
                      className={`px-3 py-1 cursor-pointer font-mono font-bold text-xs rounded border transition-all ${
                        haB === 1 ? 'bg-cyber-cyan text-white border-cyber-cyan' : 'bg-transparent text-slate-500 border-slate-800'
                      }`}
                    >
                      {haB}
                    </button>
                  </div>
                </div>
              )}

              {selectedCircuit === 'FULL_ADDER' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex justify-between items-center bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="text-xs text-slate-300 font-mono">INPUT A</span>
                    <button
                      onClick={() => toggleFullAdderInput('A')}
                      className={`px-3 py-1 cursor-pointer font-mono font-bold text-xs rounded border transition-all ${
                        faA === 1 ? 'bg-cyber-cyan text-white border-cyber-cyan' : 'bg-transparent text-slate-500 border-slate-800'
                      }`}
                    >
                      {faA}
                    </button>
                  </div>
                  <div className="flex justify-between items-center bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="text-xs text-slate-300 font-mono">INPUT B</span>
                    <button
                      onClick={() => toggleFullAdderInput('B')}
                      className={`px-3 py-1 cursor-pointer font-mono font-bold text-xs rounded border transition-all ${
                        faB === 1 ? 'bg-cyber-cyan text-white border-cyber-cyan' : 'bg-transparent text-slate-500 border-slate-800'
                      }`}
                    >
                      {faB}
                    </button>
                  </div>
                  <div className="flex justify-between items-center bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                    <span className="text-xs text-slate-300 font-mono">CARRY IN (Cin)</span>
                    <button
                      onClick={() => toggleFullAdderInput('Cin')}
                      className={`px-3 py-1 cursor-pointer font-mono font-bold text-xs rounded border transition-all ${
                        faCin === 1 ? 'bg-cyber-cyan text-white border-cyber-cyan' : 'bg-transparent text-slate-500 border-slate-800'
                      }`}
                    >
                      {faCin}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Truth Table */}
            <div className="glass-panel p-4 rounded-xl border border-cyber-border flex flex-col gap-2">
              <span className="text-[10px] text-cyber-cyan font-mono tracking-widest uppercase block mb-1">
                ตารางความจริง (Truth Table)
              </span>
              {renderCombinationalTruthTable()}
            </div>

          </div>

        </div>

      </div>

      {/* Thai Info progressive explanation card */}
      <InfoCard
        title="Hardware Layer 1 (Gate Level)"
        thaiTitle="ทำความคุ้นเคยกับจุดกำเนิดฮาร์ดแวร์"
        metaphor={<p className="font-sans">{currentGate.metaphor}</p>}
        deepDive={
          <div className="space-y-2 font-sans">
            <p>{currentGate.deepDive}</p>
            <p className="text-xs text-slate-400 mt-2 font-mono">
              * เกร็ดน่ารู้: ในหนังสือจริง คุณจะต้องเขียนไฟล์ HDL (Hardware Description Language) สำหรับเกตเหล่านี้ทั้งหมดโดยเริ่มต่อจากฟังก์ชัน Nand ก่อนจะทดสอบผ่าน Hardware Simulator ของหลักสูตร
            </p>
          </div>
        }
      />
    </div>
  );
};
