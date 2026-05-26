import React, { useState, useMemo } from 'react';
import { InfoCard } from '../InfoCard';
import { TipCard } from '../TipCard';
import { RotateCcw, SkipForward, ArrowRight, Activity, Terminal, Binary } from 'lucide-react';
import { parseMarkdown } from '../../utils/markdown';

interface CpuStep {
  address: number;
  asm: string;
  desc: string;
  effect: (regs: CpuRegs) => { nextRegs: CpuRegs; busInfo: string };
}

interface CpuRegs {
  A: number;
  D: number;
  PC: number;
  [key: string]: number;
}

// Preset Programs in Hack Assembly
const PRESET_LOOP_ASM = [
  "@5",
  "D=A",
  "@3",
  "D=D+A",
  "@0",
  "D;JGT"
];

const PRESET_ADD3_ASM = [
  "@2",
  "D=A",
  "@3",
  "D=D+A",
  "@4",
  "D=D+A"
];

const PRESET_COUNTDOWN_ASM = [
  "@5",
  "D=A",
  "@1",
  "D=D-A",
  "@2",
  "D;JGT"
];

const PRESET_FINDMAX_ASM = [
  "@3",
  "D=A",
  "@7",
  "D=D-A",
  "@7",
  "D;JGT",
  "@7",
  "D=A"
];

const PRESET_MULTIPLY_ASM = [
  "@0",
  "D=A",
  "@3",
  "D=D+A",
  "@3",
  "D=D+A"
];

// Helper to parse assembly line text into a dynamic CpuStep
const parseAsmToCpuStep = (asmStr: string, address: number): CpuStep => {
  const asm = asmStr.trim();
  if (asm.startsWith('@')) {
    const valStr = asm.substring(1);
    const val = parseInt(valStr, 10);
    const isNum = !isNaN(val);
    const targetVal = isNum ? val : 0;
    return {
      address,
      asm,
      desc: `โหลดค่าคงที่ ${targetVal} เข้า A-Register`,
      effect: (r) => {
        const nextRegs = { ...r, A: targetVal, PC: r.PC + 1 };
        return { nextRegs, busInfo: `ROM -> A-Register (ส่งค่าคงที่ ${targetVal})` };
      }
    };
  }

  // C-instruction: dest=comp;jump or dest=comp or comp;jump or comp
  let dest = '';
  let comp = '';
  let jump = '';

  let temp = asm;
  if (temp.includes('=')) {
    const parts = temp.split('=');
    dest = parts[0].trim();
    temp = parts[1];
  }
  if (temp.includes(';')) {
    const parts = temp.split(';');
    comp = parts[0].trim();
    jump = parts[1].trim();
  } else {
    comp = temp.trim();
  }

  const descParts: string[] = [];
  if (comp) descParts.push(`คำนวณ ${comp}`);
  if (dest) descParts.push(`เก็บใน ${dest}`);
  if (jump) descParts.push(`กระโดดเมื่อ ${jump}`);
  const desc = descParts.join(' ') || 'คำสั่งว่าง (NOP)';

  return {
    address,
    asm,
    desc,
    effect: (r) => {
      let aluOut = 0;
      let compDesc = '';
      const c = comp.replace(/\s+/g, '').toUpperCase();

      if (c === '0') { aluOut = 0; compDesc = '0'; }
      else if (c === '1') { aluOut = 1; compDesc = '1'; }
      else if (c === '-1') { aluOut = -1; compDesc = '-1'; }
      else if (c === 'D') { aluOut = r.D; compDesc = `D (${r.D})`; }
      else if (c === 'A') { aluOut = r.A; compDesc = `A (${r.A})`; }
      else if (c === '!D') { aluOut = ~r.D & 0xFFFF; compDesc = `!D`; }
      else if (c === '!A') { aluOut = ~r.A & 0xFFFF; compDesc = `!A`; }
      else if (c === '-D') { aluOut = -r.D; compDesc = `-D`; }
      else if (c === '-A') { aluOut = -r.A; compDesc = `-A`; }
      else if (c === 'D+1' || c === '1+D') { aluOut = r.D + 1; compDesc = `D+1 (${r.D + 1})`; }
      else if (c === 'A+1' || c === '1+A') { aluOut = r.A + 1; compDesc = `A+1 (${r.A + 1})`; }
      else if (c === 'D-1') { aluOut = r.D - 1; compDesc = `D-1 (${r.D - 1})`; }
      else if (c === 'A-1') { aluOut = r.A - 1; compDesc = `A-1 (${r.A - 1})`; }
      else if (c === 'D+A' || c === 'A+D') { aluOut = r.D + r.A; compDesc = `D+A (${r.D + r.A})`; }
      else if (c === 'D-A') { aluOut = r.D - r.A; compDesc = `D-A (${r.D - r.A})`; }
      else if (c === 'A-D') { aluOut = r.A - r.D; compDesc = `A-D (${r.A - r.D})`; }
      else if (c === 'D&A' || c === 'A&D') { aluOut = r.D & r.A; compDesc = `D&A`; }
      else if (c === 'D|A' || c === 'A|D') { aluOut = r.D | r.A; compDesc = `D|A`; }
      else {
        aluOut = r.D;
        compDesc = comp ? `คำนวณ ${comp}` : 'D';
      }

      // Apply 16-bit word overflow emulation
      aluOut = aluOut & 0xFFFF;
      if (aluOut > 32767) {
        aluOut = aluOut - 65536;
      }

      let shouldJump = false;
      const j = jump.toUpperCase();
      if (j === 'JGT') shouldJump = aluOut > 0;
      else if (j === 'JEQ') shouldJump = aluOut === 0;
      else if (j === 'JGE') shouldJump = aluOut >= 0;
      else if (j === 'JLT') shouldJump = aluOut < 0;
      else if (j === 'JNE') shouldJump = aluOut !== 0;
      else if (j === 'JLE') shouldJump = aluOut <= 0;
      else if (j === 'JMP') shouldJump = true;

      const nextPC = shouldJump ? r.A : r.PC + 1;

      const nextRegs = { ...r };
      const d = dest.toUpperCase();
      if (d.includes('A')) nextRegs.A = aluOut;
      if (d.includes('D')) nextRegs.D = aluOut;
      nextRegs.PC = nextPC;

      let busInfo = '';
      if (dest && jump) {
        busInfo = `ALU (${compDesc}) -> บันทึกเข้า ${dest} & Jump ตรวจสอบ (${aluOut}) ${shouldJump ? `สำเร็จ -> PC=${r.A}` : '-> PC++'}`;
      } else if (dest) {
        busInfo = `ALU (${compDesc}) -> บันทึกเข้า ${dest}`;
      } else if (jump) {
        busInfo = `Jump ตรวจสอบ (${aluOut}) ${shouldJump ? `สำเร็จ -> PC=${r.A}` : '-> PC++'}`;
      } else {
        busInfo = `ALU (${compDesc})`;
      }

      return { nextRegs, busInfo };
    }
  };
};

// Quick descriptor parser for Custom Editor UI lines
const parseAsmText = (asmStr: string) => {
  const asm = asmStr.trim();
  if (!asm) return { type: 'N/A', desc: 'ว่างเปล่า' };
  if (asm.startsWith('@')) {
    const val = parseInt(asm.substring(1), 10);
    if (isNaN(val)) return { type: 'A', desc: 'A-Register: รอกำหนดค่าคงที่...' };
    return { type: 'A', desc: `โหลดค่าคงที่ ${val} เข้า A-Register` };
  }

  let dest = '';
  let comp = '';
  let jump = '';
  let temp = asm;

  if (temp.includes('=')) {
    const parts = temp.split('=');
    dest = parts[0].trim();
    temp = parts[1];
  }
  if (temp.includes(';')) {
    const parts = temp.split(';');
    comp = parts[0].trim();
    jump = parts[1].trim();
  } else {
    comp = temp.trim();
  }

  if (!dest && !comp && !jump) {
    return { type: 'C', desc: 'คำสั่ง NOP เปล่า' };
  }

  let desc = '';
  if (dest) desc += `${dest} = `;
  desc += comp || 'ALU';
  if (jump) desc += ` (ข้ามเมื่อ ${jump})`;

  return { type: 'C', desc };
};

// Converts Hack assembly instructions into their 16-bit binary equivalents
const asmToBinary16 = (asmStr: string): string => {
  const asm = asmStr.trim();
  if (!asm) return '0000000000000000';
  if (asm.startsWith('@')) {
    const val = parseInt(asm.substring(1), 10);
    const num = isNaN(val) ? 0 : val;
    const binary = (num & 0x7FFF).toString(2).padStart(15, '0');
    return '0' + binary;
  }

  // C-instruction
  let dest = '';
  let comp = '';
  let jump = '';

  let temp = asm;
  if (temp.includes('=')) {
    const parts = temp.split('=');
    dest = parts[0].trim();
    temp = parts[1];
  }
  if (temp.includes(';')) {
    const parts = temp.split(';');
    comp = parts[0].trim();
    jump = parts[1].trim();
  } else {
    comp = temp.trim();
  }

  // Parse comp (a and c1-c6)
  let ac = '0000000';
  const c = comp.replace(/\s+/g, '').toUpperCase();
  switch (c) {
    case '0': ac = '0101010'; break;
    case '1': ac = '0111111'; break;
    case '-1': ac = '0111010'; break;
    case 'D': ac = '0001100'; break;
    case 'A': ac = '0110000'; break;
    case 'M': ac = '1110000'; break;
    case '!D': ac = '0001101'; break;
    case '!A': ac = '0110001'; break;
    case '!M': ac = '1110001'; break;
    case '-D': ac = '0001111'; break;
    case '-A': ac = '0110011'; break;
    case '-M': ac = '1110011'; break;
    case 'D+1': case '1+D': ac = '0011111'; break;
    case 'A+1': case '1+A': ac = '0110111'; break;
    case 'M+1': case '1+M': ac = '1110111'; break;
    case 'D-1': ac = '0001110'; break;
    case 'A-1': ac = '0110010'; break;
    case 'M-1': ac = '1110010'; break;
    case 'D+A': case 'A+D': ac = '0000010'; break;
    case 'D+M': case 'M+D': ac = '1000010'; break;
    case 'D-A': ac = '0010011'; break;
    case 'D-M': ac = '1010011'; break;
    case 'A-D': ac = '0000111'; break;
    case 'M-D': ac = '1000111'; break;
    case 'D&A': case 'A&D': ac = '0000000'; break;
    case 'D&M': case 'M&D': ac = '1000000'; break;
    case 'D|A': case 'A|D': ac = '0010101'; break;
    case 'D|M': case 'M|D': ac = '1010101'; break;
    default: ac = '0001100'; break; // Default to D
  }

  // Parse dest (d1 d2 d3)
  const d1 = dest.includes('A') ? '1' : '0';
  const d2 = dest.includes('D') ? '1' : '0';
  const d3 = dest.includes('M') ? '1' : '0';
  const destBits = d1 + d2 + d3;

  // Parse jump (j1 j2 j3)
  let jumpBits = '000';
  const j = jump.toUpperCase();
  if (j === 'JGT') jumpBits = '001';
  else if (j === 'JEQ') jumpBits = '010';
  else if (j === 'JGE') jumpBits = '011';
  else if (j === 'JLT') jumpBits = '100';
  else if (j === 'JNE') jumpBits = '101';
  else if (j === 'JLE') jumpBits = '110';
  else if (j === 'JMP') jumpBits = '111';

  return '111' + ac + destBits + jumpBits;
};

// Spaced binary formatting helper (xxxx xxxx xxxx xxxx)
const formatBinary16 = (bin: string): string => {
  return `${bin.substring(0, 4)} ${bin.substring(4, 8)} ${bin.substring(8, 12)} ${bin.substring(12, 16)}`;
};

export const Layer4_CPU: React.FC = () => {
  const [regs, setRegs] = useState<CpuRegs>({ A: 0, D: 0, PC: 0 });
  const [busActive, setBusActive] = useState<string>('idle');
  const [busData, setBusData] = useState<string>('');
  const [consoleLogs, setConsoleLogs] = useState<string[]>(["[System initialized] ห้องเครื่อง CPU พร้อมใช้งาน"]);
  const [showBlueprint, setShowBlueprint] = useState<boolean>(false);
  const [showCheatsheet, setShowCheatsheet] = useState<boolean>(false);

  // Program selection and custom assembly states
  const [programPreset, setProgramPreset] = useState<string>('loop');
  const [customAsm, setCustomAsm] = useState<string[]>([
    "@10",
    "D=A",
    "@5",
    "D=D-A",
    "@0",
    "D;JEQ"
  ]);

  const cpuProgram = useMemo(() => {
    let asmList = PRESET_LOOP_ASM;
    if (programPreset === 'add3') {
      asmList = PRESET_ADD3_ASM;
    } else if (programPreset === 'countdown') {
      asmList = PRESET_COUNTDOWN_ASM;
    } else if (programPreset === 'findmax') {
      asmList = PRESET_FINDMAX_ASM;
    } else if (programPreset === 'multiply') {
      asmList = PRESET_MULTIPLY_ASM;
    } else if (programPreset === 'custom') {
      asmList = customAsm;
    }
    return asmList.map((asm, idx) => parseAsmToCpuStep(asm, idx));
  }, [programPreset, customAsm]);

  // 16-Bit Custom Instruction Sandbox (MSB to LSB: index 0 is bit 15, index 15 is bit 0)
  // Pre-loaded with custom C-Instruction "D=D+A;JGT" -> 1110 0000 1001 0001
  const [customInst, setCustomInst] = useState<number[]>([1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1]);

  const isIdle = busActive === 'idle';
  const isAInst = busActive.startsWith('@');
  const isCInst = !isIdle && !isAInst;
  const isJumpInst = !isIdle && !isAInst && busActive.includes(';');

  const destPart = useMemo(() => {
    if (!busActive.includes('=')) return '';
    return busActive.split('=')[0].trim();
  }, [busActive]);

  const compPart = useMemo(() => {
    let part = busActive;
    if (part.includes('=')) {
      part = part.split('=')[1];
    }
    if (part.includes(';')) {
      part = part.split(';')[0];
    }
    return part.trim();
  }, [busActive]);

  // Execute a single micro-clock step
  const handleSingleStep = () => {
    const currentPC = regs.PC >= cpuProgram.length ? 0 : regs.PC;
    const currentStep = cpuProgram[currentPC];

    const { nextRegs, busInfo } = currentStep.effect(regs);

    setBusActive(currentStep.asm);
    setBusData(busInfo);
    setRegs(nextRegs);

    setConsoleLogs(prev => [
      `[PC: ${currentPC}] เคาะคำสั่ง ${currentStep.asm} ➡️ ${currentStep.desc} (${busInfo})`,
      ...prev.slice(0, 19)
    ]);
  };

  const handleReset = () => {
    setRegs({ A: 0, D: 0, PC: 0 });
    setBusActive('idle');
    setBusData('');
    setConsoleLogs(["[System reset] รีเซตตัวนับและกล่องความจำทั้งหมดกลับไปเริ่มต้น"]);
  };

  const to8BitBin = (num: number): string => {
    return (num & 255).toString(2).padStart(8, '0');
  };

  const parseInstruction = (bits: number[]) => {
    const isA = bits[0] === 0;

    if (isA) {
      // 15-bit address constant
      let val = 0;
      for (let i = 1; i < 16; i++) {
        val = (val << 1) + bits[i];
      }
      return {
        type: 'A',
        asm: `@${val}`,
        binaryStr: bits.join(''),
        desc: `โหลดค่าคงที่ ${val} เข้า A-Register`,
        details: `นี่คือ **A-instruction** (สังเกตจากบิตซ้ายสุด #15 เป็น **0**) ซึ่งจะโหลดค่าคงที่ขนาด 15 บิตมีค่าเท่ากับ **${val}** ในระบบฐานสิบไปบันทึกเก็บไว้ในกล่องความจำ **A-Register** ทันทีเมื่อมีจังหวะ Clock ถัดไป ข้อมูลนี้สามารถนำไปใช้งานเป็นค่าคงที่สำหรับการคำนวณ หรือระบุตำแหน่งหน่วยความจำหลัก (RAM Address) ในขั้นตอนถัดไปได้ด้วย!`
      };
    } else {
      // C-instruction: i xx a cccccc ddd jjj
      const a = bits[3];

      // ALU bits c1..c6: bits[4..9]
      const c1 = bits[4];
      const c2 = bits[5];
      const c3 = bits[6];
      const c4 = bits[7];
      const c5 = bits[8];
      const c6 = bits[9];
      const cCode = `${c1}${c2}${c3}${c4}${c5}${c6}`;

      // Dest bits d1..d3: bits[10..12]
      const d1 = bits[10];
      const d2 = bits[11];
      const d3 = bits[12];

      // Jump bits j1..j3: bits[13..15]
      const j1 = bits[13];
      const j2 = bits[14];
      const j3 = bits[15];
      const jCode = `${j1}${j2}${j3}`;

      let compStr = '';
      let compDesc = '';
      const operandStr = a === 0 ? 'A' : 'M';

      switch (cCode) {
        case '101010': compStr = '0'; compDesc = 'เคลียร์บอร์ดคำนวณให้ปล่อยกระแสออกเป็น 0'; break;
        case '111111': compStr = '1'; compDesc = 'สั่ง ALU จ่ายไฟเป็นค่าคงที่ 1'; break;
        case '111010': compStr = '-1'; compDesc = 'สั่ง ALU จ่ายไฟเป็นค่าคงที่ -1'; break;
        case '001100': compStr = 'D'; compDesc = 'ดึงกระแสและข้อมูลหลักจาก D-Register'; break;
        case '110000': compStr = operandStr; compDesc = `ดึงกระแสและข้อมูลหลักจาก ${operandStr}-Register`; break;
        case '001101': compStr = '!D'; compDesc = 'สลับบิตไฟฟ้าทั้งหมดของ D-Register (!D)'; break;
        case '110001': compStr = `!${operandStr}`; compDesc = `สลับบิตไฟฟ้าทั้งหมดของ ${operandStr}-Register (!${operandStr})`; break;
        case '001111': compStr = '-D'; compDesc = 'เปลี่ยนค่าขั้วผลลัพธ์ D-Register เป็นลบ (-D)'; break;
        case '110011': compStr = `-${operandStr}`; compDesc = `เปลี่ยนค่าขั้วผลลัพธ์ ${operandStr}-Register เป็นลบ (-${operandStr})`; break;
        case '011111': compStr = 'D+1'; compDesc = 'นำค่า D-Register มาบวกเพิ่ม 1 (D + 1)'; break;
        case '110111': compStr = `${operandStr}+1`; compDesc = `นำค่า ${operandStr}-Register มาบวกเพิ่ม 1 (${operandStr} + 1)`; break;
        case '001110': compStr = 'D-1'; compDesc = 'นำค่า D-Register มาลดทอน 1 (D - 1)'; break;
        case '110010': compStr = `${operandStr}-1`; compDesc = `นำค่า ${operandStr}-Register มาลดทอน 1 (${operandStr} - 1)`; break;
        case '000010': compStr = `D+${operandStr}`; compDesc = `คำนวณผลรวมไฟ D บวกกับ ${operandStr} (D + ${operandStr})`; break;
        case '010011': compStr = `D-${operandStr}`; compDesc = `คำนวณหักล้าง D ลบด้วย ${operandStr} (D - ${operandStr})`; break;
        case '000111': compStr = `${operandStr}-D`; compDesc = `คำนวณหักล้าง ${operandStr} ลบด้วย D (${operandStr} - D)`; break;
        case '000000': compStr = `D&${operandStr}`; compDesc = `ทำตรรกะ And เชิงบิตระหว่าง D และ ${operandStr} (D & ${operandStr})`; break;
        case '010101': compStr = `D|${operandStr}`; compDesc = `ทำตรรกะ Or เชิงบิตระหว่าง D และ ${operandStr} (D | ${operandStr})`; break;
        default:
          compStr = `ALU_OP(${cCode})`;
          compDesc = `คำนวณพิเศษตามขาเกตควบคุม ALU [zx:${c1}, nx:${c2}, zy:${c3}, ny:${c4}, f:${c5}, no:${c6}]`;
      }

      let destStr = '';
      let destDesc = '';
      if (d1 === 1) destStr += 'A';
      if (d2 === 1) destStr += 'D';
      if (d3 === 1) destStr += 'M';

      if (destStr) {
        const destArr = [];
        if (d1 === 1) destArr.push('A-Register');
        if (d2 === 1) destArr.push('D-Register');
        if (d3 === 1) destArr.push('หน่วยความจำ RAM M (พิกัดตาม A)');
        destDesc = `ส่งกระแสบิตผลลัพธ์ไปเขียนทับลงที่ **${destArr.join(' และ ')}**`;
      } else {
        destDesc = 'ไม่มีการเขียนผลลัพธ์เก็บลงในหน่วยความจำใด ๆ (คำนวณเปรียบเทียบตรรกะเปล่า)';
      }

      let jumpStr = '';
      let jumpDesc = '';
      switch (jCode) {
        case '001': jumpStr = 'JGT'; jumpDesc = 'ถ้าผลคำนวณของ ALU มีค่ามากกว่าศูนย์ (> 0) จะสั่งสับสวิตช์ข้ามบรรทัดโค้ดไปที่ตำแหน่งของ A-Register ทันที'; break;
        case '010': jumpStr = 'JEQ'; jumpDesc = 'ถ้าผลคำนวณของ ALU มีค่าเท่ากับศูนย์ (== 0) จะสั่งสับสวิตช์ข้ามบรรทัดโค้ดไปที่ตำแหน่งของ A-Register ทันที'; break;
        case '011': jumpStr = 'JGE'; jumpDesc = 'ถ้าผลคำนวณของ ALU มีค่ามากกว่าหรือเท่ากับศูนย์ (>= 0) จะสั่งสับสวิตช์ข้ามบรรทัดโค้ดไปที่ตำแหน่งของ A-Register ทันที'; break;
        case '100': jumpStr = 'JLT'; jumpDesc = 'ถ้าผลคำนวณของ ALU มีค่าต่ำกว่าศูนย์ (< 0) จะสั่งสับสวิตช์ข้ามบรรทัดโค้ดไปที่ตำแหน่งของ A-Register ทันที'; break;
        case '101': jumpStr = 'JNE'; jumpDesc = 'ถ้าผลคำนวณของ ALU มีค่าไม่เท่ากับศูนย์ (!= 0) จะสั่งสับสวิตช์ข้ามบรรทัดโค้ดไปที่ตำแหน่งของ A-Register ทันที'; break;
        case '110': jumpStr = 'JLE'; jumpDesc = 'ถ้าผลคำนวณของ ALU มีค่าต่ำกว่าหรือเท่ากับศูนย์ (<= 0) จะสั่งสับสวิตช์ข้ามบรรทัดโค้ดไปที่ตำแหน่งของ A-Register ทันที'; break;
        case '111': jumpStr = 'JMP'; jumpDesc = 'สั่งกระโดดข้ามลำดับ (Unconditional JUMP) ไปทำงานบรรทัดชี้ใน A-Register โดยไม่มีเงื่อนไขใด ๆ'; break;
        default: jumpStr = ''; jumpDesc = 'รันคำสั่งแถวถัดไปตามปกติโดยปล่อยให้ตัวนับบวกเพิ่มทีละ 1 (PC = PC + 1)';
      }

      let asmStr = '';
      if (destStr) {
        asmStr += `${destStr}=`;
      }
      asmStr += compStr;
      if (jumpStr) {
        asmStr += `;${jumpStr}`;
      }

      return {
        type: 'C',
        asm: asmStr,
        binaryStr: bits.join(''),
        desc: `คำนวณ ${compStr} ${destStr ? `แล้วบันทึก ${destStr}` : ''} ${jumpStr ? `และกระโดด JUMP (${jumpStr})` : ''}`,
        details: `นี่คือ **C-instruction** (สังเกตจากบิตซ้ายสุด #15 เป็น **1**)\n\n` +
          `• **ขั้นตอนคำนวณ (Computation):** ${compDesc}\n` +
          `• **ขอบเขตบันทึก (Destination):** ${destDesc}\n` +
          `• **เงื่อนไขทางเลือก (Conditional Jump):** ${jumpDesc}`
      };
    }
  };

  const renderCpuBlueprintSVG = () => {
    const activeROM_Decoder = !isIdle;
    const activeROM_MuxA = isAInst;
    const activeMuxA_AReg = isAInst;
    const activeDec_LoadA = isAInst || (!isIdle && destPart.includes('A'));
    const activeAReg_MuxAM = isCInst;
    const activeMuxAM_ALU = isCInst;
    const activeDReg_ALU = !isIdle && (compPart.includes('D') || isJumpInst);
    const activeALU_DReg = !isIdle && destPart.includes('D');
    const activeDec_LoadD = !isIdle && destPart.includes('D');
    const activeDec_ALU = isCInst;
    const activeDec_Jump = isJumpInst;
    const activeALU_Jump = isJumpInst;
    const activeJump_LoadPC = isJumpInst;
    const activeAReg_PC = isJumpInst;
    const activePC_ROM = !isIdle;

    const getAluOpText = () => {
      if (isIdle) return "Standby";
      if (isAInst) return "A-Register";
      return compPart || "Standby";
    };

    const drawWire = (d: string, isActive: boolean, colorType: 'cyan' | 'green' | 'pink' | 'purple') => {
      let color = '#334155'; // slate-700
      let opacity = 0.35;
      let className = '';

      if (isActive) {
        opacity = 1;
        if (colorType === 'cyan') color = '#06b6d4';
        else if (colorType === 'green') color = '#10b981';
        else if (colorType === 'pink') color = '#ec4899';
        else color = '#a855f7';
        className = 'animate-signal';
      }

      return (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={isActive ? 3 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={opacity}
          className={className}
          style={isActive ? { filter: 'url(#neon-glow)' } : undefined}
        />
      );
    };

    return (
      <svg
        viewBox="0 0 820 480"
        width="100%"
        height="100%"
        className="max-h-[480px]"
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
          {Array.from({ length: 25 }).map((_, i) => (
            <line key={`h-${i}`} x1="0" y1={i * 20} x2="820" y2={i * 20} stroke="#cbd5e1" strokeWidth="1" />
          ))}
          {Array.from({ length: 41 }).map((_, i) => (
            <line key={`v-${i}`} x1={i * 20} y1="0" x2={i * 20} y2="480" stroke="#cbd5e1" strokeWidth="1" />
          ))}
        </g>

        {/* ==================== WIRING ==================== */}
        {/* ROM to Decoder */}
        {drawWire("M 160 110 L 200 110", activeROM_Decoder, 'cyan')}

        {/* ROM to Mux A input B */}
        {drawWire("M 160 110 L 175 110 L 175 40 L 340 40 L 340 175 L 365 175", activeROM_MuxA, 'cyan')}

        {/* ALU output feedback to Mux A input A */}
        {drawWire("M 740 220 L 765 220 L 765 20 L 330 20 L 330 145 L 365 145", !isIdle, 'pink')}

        {/* Mux A output to A-Register */}
        {drawWire("M 380 190 L 410 190 L 410 170 L 450 170", activeMuxA_AReg, 'cyan')}

        {/* Decoder to Load A-Reg */}
        {drawWire("M 250 170 L 250 230 L 415 230 L 415 130 L 500 130 L 500 140", activeDec_LoadA, 'green')}

        {/* A-Register to Mux AM input A */}
        {drawWire("M 550 170 L 580 170", activeAReg_MuxAM, 'cyan')}

        {/* A-Register to PC input */}
        {drawWire("M 550 170 L 570 170 L 570 110 L 30 110 L 30 390 L 50 390", activeAReg_PC, 'cyan')}

        {/* Mux AM output to ALU input Y */}
        {drawWire("M 590 195 L 630 195 L 630 250 L 670 250", activeMuxAM_ALU, 'cyan')}

        {/* ALU Output to D-Register input */}
        {drawWire("M 740 220 L 755 220 L 755 330 L 420 330 L 420 290 L 450 290", activeALU_DReg, 'pink')}

        {/* D-Register output to ALU input X */}
        {drawWire("M 550 290 L 630 290 L 630 190 L 670 190", activeDReg_ALU, 'pink')}

        {/* Decoder to Load D-Reg */}
        {drawWire("M 250 170 L 250 230 L 500 230 L 500 260", activeDec_LoadD, 'green')}

        {/* Decoder to ALU control */}
        {drawWire("M 300 120 L 705 120 L 705 160", activeDec_ALU, 'green')}

        {/* Decoder to Jump Logic */}
        {drawWire("M 230 170 L 230 350 L 650 350 L 650 395 L 680 395", activeDec_Jump, 'green')}

        {/* ALU flags to Jump Logic */}
        {drawWire("M 705 280 L 705 360", activeALU_Jump, 'green')}

        {/* Jump Logic to PC load */}
        {drawWire("M 680 395 L 680 450 L 100 450 L 100 420", activeJump_LoadPC, 'green')}

        {/* PC output back to ROM */}
        {drawWire("M 160 390 L 180 390 L 180 470 L 15 470 L 15 120 L 50 120", activePC_ROM, 'purple')}

        {/* Clocks */}
        {drawWire("M 340 340 L 340 210 L 470 210 L 470 200", !isIdle, 'purple')}
        {drawWire("M 340 340 L 340 325 L 470 325 L 470 320", !isIdle, 'purple')}
        {drawWire("M 340 340 L 340 430 L 130 430 L 130 420", !isIdle, 'purple')}

        {/* ==================== COMPONENTS ==================== */}
        {/* ROM BLOCK */}
        <g transform="translate(50, 70)">
          <rect x="0" y="0" width="110" height="80" rx="8" fill="#0f172a" stroke={activePC_ROM ? "#06b6d4" : "#475569"} strokeWidth="2" style={activePC_ROM ? { filter: 'url(#neon-glow)' } : undefined} />
          <text x="55" y="24" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="bold" fontFamily="monospace">ROM (Code)</text>
          <text x="55" y="48" textAnchor="middle" fill="#06b6d4" fontSize="16" fontWeight="black" fontFamily="monospace">
            {isIdle ? "idle" : (cpuProgram[regs.PC % cpuProgram.length]?.asm || "idle")}
          </text>
          <text x="55" y="68" textAnchor="middle" fill="#64748b" fontSize="8" fontFamily="sans-serif">Instruction Memory</text>
        </g>

        {/* DECODER BLOCK */}
        <g transform="translate(200, 70)">
          <rect x="0" y="0" width="100" height="100" rx="8" fill="#0f172a" stroke={activeROM_Decoder ? "#10b981" : "#475569"} strokeWidth="2" style={activeROM_Decoder ? { filter: 'url(#neon-glow)' } : undefined} />
          <text x="50" y="24" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="bold" fontFamily="monospace">DECODER</text>
          <text x="50" y="48" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold" fontFamily="sans-serif">
            {isIdle ? "Standby" : isAInst ? "A-Instruction" : "C-Instruction"}
          </text>
          <text x="50" y="68" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">Opcode | ALU Ctrl</text>
          <text x="50" y="82" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">Dest | Jump bits</text>
        </g>

        {/* MUX A */}
        <g transform="translate(380, 160)">
          <polygon points="-15,-30 15,-30 10,30 -10,30" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <text x="0" y="-8" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold" fontFamily="monospace">Mux A</text>
          <text x="-12" y="-14" fill="#64748b" fontSize="6" fontFamily="monospace">ALU</text>
          <text x="-12" y="18" fill="#64748b" fontSize="6" fontFamily="monospace">ROM</text>
          <path d={isAInst ? "M -10 15 L 8 0" : "M -10 -15 L 8 0"} fill="none" stroke={isAInst ? "#06b6d4" : (!isIdle && destPart.includes('A') ? "#ec4899" : "#334155")} strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* A-REGISTER */}
        <g transform="translate(450, 140)">
          <rect x="0" y="0" width="100" height="60" rx="8" fill="#0f172a" stroke={activeMuxA_AReg ? "#06b6d4" : "#475569"} strokeWidth="2" style={activeMuxA_AReg ? { filter: 'url(#neon-glow)' } : undefined} />
          <text x="50" y="20" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold" fontFamily="monospace">A-REGISTER</text>
          <text x="50" y="42" textAnchor="middle" fill="#06b6d4" fontSize="16" fontWeight="black" fontFamily="monospace">{regs.A}</text>
          {activeDec_LoadA && (
            <text x="50" y="52" textAnchor="middle" fill="#10b981" fontSize="7" fontFamily="monospace">LOAD=1</text>
          )}
        </g>

        {/* D-REGISTER */}
        <g transform="translate(450, 260)">
          <rect x="0" y="0" width="100" height="60" rx="8" fill="#0f172a" stroke={activeALU_DReg ? "#ec4899" : "#475569"} strokeWidth="2" style={activeALU_DReg ? { filter: 'url(#neon-glow)' } : undefined} />
          <text x="50" y="20" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold" fontFamily="monospace">D-REGISTER</text>
          <text x="50" y="42" textAnchor="middle" fill="#ec4899" fontSize="16" fontWeight="black" fontFamily="monospace">{regs.D}</text>
          {activeDec_LoadD && (
            <text x="50" y="52" textAnchor="middle" fill="#10b981" fontSize="7" fontFamily="monospace">LOAD=1</text>
          )}
        </g>

        {/* MUX AM */}
        <g transform="translate(590, 170)">
          <polygon points="-10,-25 10,-25 8,25 -8,25" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <text x="0" y="-6" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold" fontFamily="monospace">Mux</text>
          <text x="-8" y="-12" fill="#64748b" fontSize="5" fontFamily="monospace">A</text>
          <text x="-8" y="14" fill="#64748b" fontSize="5" fontFamily="monospace">M</text>
          <path d="M -8 -10 L 6 0" fill="none" stroke="#06b6d4" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* ALU BLOCK */}
        <g>
          <polygon points="670,160 670,205 685,220 670,235 670,280 740,250 740,190" fill="#0f172a" stroke={activeDec_ALU ? "#a855f7" : "#475569"} strokeWidth="2" style={activeDec_ALU ? { filter: 'url(#neon-glow)' } : undefined} />
          <text x="710" y="210" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="bold" fontFamily="monospace">ALU</text>
          <text x="710" y="235" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold" fontFamily="monospace">
            {getAluOpText()}
          </text>
        </g>

        {/* PROGRAM COUNTER (PC) */}
        <g transform="translate(50, 360)">
          <rect x="0" y="0" width="110" height="60" rx="8" fill="#0f172a" stroke={activePC_ROM ? "#a855f7" : "#475569"} strokeWidth="2" style={activePC_ROM ? { filter: 'url(#neon-glow)' } : undefined} />
          <text x="55" y="20" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold" fontFamily="monospace">PROGRAM COUNTER</text>
          <text x="55" y="42" textAnchor="middle" fill="#a855f7" fontSize="16" fontWeight="black" fontFamily="monospace">{regs.PC}</text>
          {activeJump_LoadPC && (
            <text x="55" y="52" textAnchor="middle" fill="#10b981" fontSize="7" fontFamily="monospace">LOAD=1 (JUMP!)</text>
          )}
        </g>

        {/* JUMP LOGIC */}
        <g transform="translate(680, 360)">
          <rect x="0" y="0" width="100" height="70" rx="8" fill="#0f172a" stroke={activeDec_Jump ? "#10b981" : "#475569"} strokeWidth="2" style={activeDec_Jump ? { filter: 'url(#neon-glow)' } : undefined} />
          <text x="50" y="20" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold" fontFamily="monospace">JUMP LOGIC</text>
          <text x="50" y="42" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold" fontFamily="sans-serif">
            {isJumpInst ? `เงื่อนไข: ${busActive.split(';')[1] || 'JMP'}` : "Standby"}
          </text>
          <text x="50" y="58" textAnchor="middle" fill={isJumpInst ? "#10b981" : "#64748b"} fontSize="8" fontFamily="sans-serif">
            {isJumpInst ? "JUMP ACTIVE" : "NO JUMP"}
          </text>
        </g>

        {/* CLOCK BLOCK */}
        <g transform="translate(300, 340)">
          <rect x="0" y="0" width="80" height="40" rx="6" fill="#0f172a" stroke="#a855f7" strokeWidth="2" style={!isIdle ? { filter: 'url(#neon-glow)' } : undefined} />
          <path d="M 10 25 L 20 25 L 20 15 L 30 15 L 30 25 L 40 25 L 40 15 L 50 15 L 50 25 L 70 25" fill="none" stroke="#a855f7" strokeWidth="1.5" />
          <text x="40" y="35" textAnchor="middle" fill="#a855f7" fontSize="7" fontWeight="bold" fontFamily="monospace">CLK</text>
        </g>

        {/* INTERACTIVE SIGNAL LABELS AND LEGENDS */}
        <g transform="translate(410, 445)">
          <text x="0" y="0" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="sans-serif">
            {isIdle ? "ระบบสแตนด์บาย — เลือกชุดคำสั่งหรือกด 'เคาะทีละคำสั่ง' ด้านบนเพื่อเริ่มจำลอง" :
              `⚡ คำสั่ง ${busActive}: ${busData}`}
          </text>
        </g>
      </svg>
    );
  };

  return (
    <div className="flex flex-col gap-6">

      {/* 16-Bit Hack Instruction Sandbox Builder */}
      <div className="glass-panel p-5 rounded-2xl border border-cyber-border/60 flex flex-col gap-4">

        <div className="flex justify-between items-center border-b border-slate-800 pb-3 flex-wrap gap-3">
          <div>
            <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
              <Binary className="w-4.5 h-4.5 text-cyber-cyan" />
              <span>เครื่องมือจำลองสร้างรหัสเครื่อง 16 บิต (16-Bit Hack Instruction Sandbox)</span>
            </h3>
            <p className="text-[10px] text-slate-500 font-sans mt-0.5">
              ทดลองคลิกบิตแต่ละหลักด้านล่าง เพื่อประกอบคำสั่งคอมพิวเตอร์และเรียนรู้วิธีการทำงานร่วมกันของขารับส่งกระแสไฟจริง!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCheatsheet(!showCheatsheet)}
              className="text-[10px] font-semibold cursor-pointer px-2.5 py-1.5 rounded-lg border border-cyber-pink/30 bg-cyber-pink/10 text-cyber-pink hover:bg-cyber-pink/20 transition-all duration-300"
            >
              {showCheatsheet ? '📖 ซ่อนคู่มือถอดบิต' : '📘 คู่มือสเปกบิต (Cheatsheet)'}
            </button>
            <span className="text-[10px] bg-cyber-cyan/15 text-cyber-cyan font-bold font-mono px-2 py-1.5 rounded-lg">
              Interactive Instruction Decoder
            </span>
          </div>
        </div>

        {/* Dynamic Cheatsheet Drawer */}
        {showCheatsheet && (
          <div className="bg-cyber-bg/70 border border-slate-800/80 rounded-xl p-4 text-[11px] font-sans text-slate-300 flex flex-col gap-4 transition-all duration-300">
            <h4 className="text-xs font-bold text-cyber-cyan border-b border-slate-800/50 pb-1.5 font-mono uppercase flex items-center gap-1">
              <span>📋 คู่มือการถอดรหัสคำสั่ง (HACK Machine Language Specifications)</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Left Column: Opcode, a-bit, destinations */}
              <div className="space-y-3">

                {/* Opcode */}
                <div className="bg-slate-950/40 p-2.5 rounded border border-cyber-purple/20">
                  <strong className="text-cyber-purple font-mono text-xs block mb-0.5">บิต #15 (Opcode): กำหนดชนิดคำสั่ง</strong>
                  <ul className="list-disc list-inside text-slate-400 pl-1 space-y-0.5">
                    <li><code className="text-white font-mono">0</code> = <strong>A-Instruction</strong> (โหลดค่าคงที่ขนาด 15 บิตเข้า A-Register)</li>
                    <li><code className="text-white font-mono">1</code> = <strong>C-Instruction</strong> (คำสั่งคำนวณ ALU และกำหนดปลายทาง/JUMP)</li>
                  </ul>
                </div>

                {/* a-bit */}
                <div className="bg-slate-950/40 p-2.5 rounded border border-cyber-cyan/20">
                  <strong className="text-cyber-cyan font-mono text-xs block mb-0.5">บิต #12 (a-bit): เลือกแหล่งข้อมูล ALU</strong>
                  <ul className="list-disc list-inside text-slate-400 pl-1 space-y-0.5">
                    <li><code className="text-white font-mono">0</code> = นำค่าจากรีจิสเตอร์ <strong className="text-white font-mono">A</strong> เข้าไปคำนวณใน ALU</li>
                    <li><code className="text-white font-mono">1</code> = ดึงข้อมูลจากแรมความจำ <strong className="text-white font-mono">RAM[A] (M)</strong> เข้าไปคำนวณ</li>
                  </ul>
                </div>

                {/* destinations */}
                <div className="bg-slate-950/40 p-2.5 rounded border border-emerald-500/20">
                  <strong className="text-emerald-400 font-mono text-xs block mb-0.5">บิต #5 - #3 (d1, d2, d3): เลือกปลายทางบันทึก</strong>
                  <ul className="list-disc list-inside text-slate-400 pl-1 space-y-0.5">
                    <li>บิต #5 (<code className="text-white font-mono">d1</code>): บันทึกผลลัพธ์ลง <strong>A-Register</strong></li>
                    <li>บิต #4 (<code className="text-white font-mono">d2</code>): บันทึกผลลัพธ์ลง <strong>D-Register</strong></li>
                    <li>บิต #3 (<code className="text-white font-mono">d3</code>): บันทึกผลลัพธ์ลง <strong>RAM Memory (M)</strong></li>
                    <li className="text-[10px] text-slate-500 font-sans italic">* สามารถเลือกเปิด 1 พร้อมกันเพื่อบันทึกข้อมูลหลายจุดได้ (เช่น AD=D+1)</li>
                  </ul>
                </div>

              </div>

              {/* Right Column: ALU controls & Jump options */}
              <div className="space-y-3">

                {/* ALU Control Flags */}
                <div className="bg-slate-950/40 p-2.5 rounded border border-cyber-pink/20">
                  <strong className="text-cyber-pink font-mono text-xs block mb-0.5">บิต #11 - #6 (c1 - c6): ควบคุมการคำนวณ (ALU Formulas)</strong>
                  <div className="grid grid-cols-2 gap-2 text-slate-400 font-mono text-[10px]">
                    <div>
                      • <code className="text-white font-mono">101010</code> = <strong className="text-white">0</strong><br />
                      • <code className="text-white font-mono">111111</code> = <strong className="text-white">1</strong><br />
                      • <code className="text-white font-mono">111010</code> = <strong className="text-white">-1</strong><br />
                      • <code className="text-white font-mono">001100</code> = <strong className="text-white">D</strong><br />
                      • <code className="text-white font-mono">110000</code> = <strong className="text-white">A / M</strong>
                    </div>
                    <div>
                      • <code className="text-white font-mono">001101</code> = <strong className="text-white">!D</strong> (Not D)<br />
                      • <code className="text-white font-mono">011111</code> = <strong className="text-white">D + 1</strong><br />
                      • <code className="text-white font-mono">000010</code> = <strong className="text-white">D + A / M</strong><br />
                      • <code className="text-white font-mono">000000</code> = <strong className="text-white">D & A / M</strong><br />
                      • <code className="text-white font-mono">010101</code> = <strong className="text-white">D | A / M</strong>
                    </div>
                  </div>
                </div>

                {/* Jump Operations */}
                <div className="bg-slate-950/40 p-2.5 rounded border border-amber-500/20">
                  <strong className="text-amber-400 font-mono text-xs block mb-0.5">บิต #2 - #0 (j1, j2, j3): ควบคุมการข้ามพิกัดคำสั่ง (PC Jump)</strong>
                  <div className="grid grid-cols-2 gap-2 text-slate-400 font-mono text-[10px]">
                    <div>
                      • <code className="text-white font-mono">000</code> = <strong>null</strong> (รันแถวถัดไป)<br />
                      • <code className="text-white font-mono">001</code> = <strong className="text-white">JGT</strong> (ข้ามถ้า ALU &gt; 0)<br />
                      • <code className="text-white font-mono">010</code> = <strong className="text-white">JEQ</strong> (ข้ามถ้า ALU == 0)<br />
                      • <code className="text-white font-mono">011</code> = <strong className="text-white">JGE</strong> (ข้ามถ้า ALU &gt;= 0)
                    </div>
                    <div>
                      • <code className="text-white font-mono">100</code> = <strong className="text-white">JLT</strong> (ข้ามถ้า ALU &lt; 0)<br />
                      • <code className="text-white font-mono">101</code> = <strong className="text-white">JNE</strong> (ข้ามถ้า ALU != 0)<br />
                      • <code className="text-white font-mono">110</code> = <strong className="text-white">JLE</strong> (ข้ามถ้า ALU &lt;= 0)<br />
                      • <code className="text-white font-mono">111</code> = <strong className="text-white">JMP</strong> (ข้ามทันทีไร้เงื่อนไข)
                    </div>
                  </div>
                  <span className="text-[9px] text-slate-500 font-sans block mt-1">
                    * เมื่อเงื่อนไขเป็นจริง ตัวควบคุมจะตั้งค่าตำแหน่ง PC = A-Register ทันทีเพื่อกระโดดข้ามพิกัด
                  </span>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* 16 bits buttons grid */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap justify-between items-center gap-2 overflow-x-auto py-1">
            {customInst.map((val, idx) => {
              const bitIndex = 15 - idx;

              // Color coding based on Hack architecture fields
              let colorClass = 'border-slate-700 hover:border-slate-500 text-slate-400';
              let fieldLabel = '';

              if (customInst[0] === 0) {
                // For A-Instruction: Bit 15 is Opcode, Bits 14-0 are Address constant
                if (bitIndex === 15) {
                  colorClass = val === 1 ? 'border-cyber-purple bg-cyber-purple/10 text-cyber-purple' : 'border-slate-700 text-slate-400';
                  fieldLabel = 'Op';
                } else {
                  colorClass = val === 1 ? 'border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan' : 'border-slate-800/80 text-slate-600';
                  fieldLabel = 'Val';
                }
              } else {
                // For C-Instruction
                if (bitIndex === 15) {
                  colorClass = 'border-cyber-purple bg-cyber-purple/20 text-cyber-purple font-black';
                  fieldLabel = 'Op';
                } else if (bitIndex === 14 || bitIndex === 13) {
                  colorClass = 'border-slate-800 text-slate-600 opacity-40';
                  fieldLabel = 'X';
                } else if (bitIndex === 12) {
                  colorClass = val === 1 ? 'border-cyber-cyan bg-cyber-cyan/20 text-cyber-cyan font-bold' : 'border-slate-700 text-slate-500';
                  fieldLabel = 'a';
                } else if (bitIndex >= 6 && bitIndex <= 11) {
                  colorClass = val === 1 ? 'border-cyber-pink bg-cyber-pink/20 text-cyber-pink font-bold' : 'border-slate-700 text-slate-500';
                  fieldLabel = `c${12 - bitIndex}`;
                } else if (bitIndex >= 3 && bitIndex <= 5) {
                  colorClass = val === 1 ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400 font-bold' : 'border-slate-700 text-slate-500';
                  fieldLabel = `d${bitIndex - 2}`;
                } else {
                  colorClass = val === 1 ? 'border-amber-500 bg-amber-500/20 text-amber-400 font-bold' : 'border-slate-700 text-slate-500';
                  fieldLabel = `j${bitIndex + 1}`;
                }
              }

              return (
                <div key={idx} className="flex flex-col items-center gap-1 min-w-[36px]">
                  {/* Bit index */}
                  <span className="text-[8px] font-mono text-slate-500">#{bitIndex}</span>

                  {/* Bit toggle button */}
                  <button
                    onClick={() => {
                      const next = [...customInst];
                      next[idx] = next[idx] === 1 ? 0 : 1;
                      setCustomInst(next);
                    }}
                    className={`w-9 h-9 rounded-lg border font-mono font-bold text-sm flex items-center justify-center cursor-pointer transition-all active:scale-90 ${colorClass}`}
                  >
                    {val}
                  </button>

                  {/* Bit Field label */}
                  <span className="text-[8px] font-mono font-semibold text-slate-500 uppercase">{fieldLabel}</span>
                </div>
              );
            })}
          </div>

          {/* Translation Result Panel */}
          {(() => {
            const parsed = parseInstruction(customInst);
            return (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-cyber-bg/50 p-4 rounded-xl border border-cyber-border/40 mt-1">

                {/* Assembly display */}
                <div className="md:col-span-4 flex flex-col justify-center items-center border-b md:border-b-0 md:border-r border-slate-800 pb-3 md:pb-0 md:pr-4 text-center">
                  <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">ถอดภาษาแอสเซมบลี (Assembly Output)</span>
                  <span className="text-xl font-black text-cyber-cyan tracking-wide font-mono mt-1 animate-pulse">
                    {parsed.asm}
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono mt-2 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    Type-{parsed.type} Instruction
                  </span>
                </div>

                {/* Pedagogy explanation */}
                <div className="md:col-span-8 flex flex-col justify-center">
                  <span className="text-[9px] text-slate-500 font-mono tracking-widest uppercase mb-1">กลไกและเส้นทางในแผงวงจร (Hardware Micro-steps Decoder)</span>
                  <div className="text-xs text-slate-300 font-sans leading-relaxed whitespace-pre-line">
                    {parseMarkdown(parsed.details)}
                  </div>
                </div>

              </div>
            );
          })()}
        </div>

      </div>

      {/* Upper execution deck */}
      <div className="glass-panel p-4 rounded-2xl border border-cyber-border/60 flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3 flex-wrap">
          {/* Dropdown for Preset Program selection */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">ชุดคำสั่ง (Instruction Set):</span>
            <select
              value={programPreset}
              onChange={(e) => {
                const val = e.target.value;
                setProgramPreset(val);
                setRegs({ A: 0, D: 0, PC: 0 });
                setBusActive('idle');
                setBusData('');
                setConsoleLogs([`[Program loaded] โหลดโปรแกรม: ${val === 'loop' ? 'วนลูปคำนวณ 5 + 3 (เดิม)' :
                    val === 'add3' ? 'บวกเลข 3 ตัวติดกัน (2 + 3 + 4)' :
                      val === 'countdown' ? 'ลูปตัวนับถอยหลังนับถอยหลังจาก 5 ถึง 0' :
                        val === 'findmax' ? 'หาค่าสูงสุดเปรียบเทียบระหว่าง 3 และ 7' :
                          val === 'multiply' ? 'จำลองสมการคูณ 3 x 2 ด้วยการบวกสะสมซ้ำ' :
                            'กำหนดชุดคำสั่งด้วยตนเอง (Custom)'
                  }`]);
              }}
              className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-cyber-cyan transition-colors cursor-pointer"
            >
              <option value="loop">บวกเลข 2 ตัวติดกัน (5 + 3)</option>
              <option value="add3">บวกเลข 3 ตัวติดกัน (2 + 3 + 4)</option>
              <option value="countdown">ลูปตัวนับถอยหลัง (Countdown Loop)</option>
              <option value="findmax">ตรวจสอบเปรียบเทียบหาค่าสูงสุด (Find Max)</option>
              <option value="multiply">การคูณเลขแบบบวกสะสม (Multiply via Add)</option>
              <option value="custom">กำหนดคำสั่งเอง (Custom Instructions)</option>
            </select>
          </div>

          <button
            onClick={handleSingleStep}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-cyber-cyan text-slate-900 font-bold rounded-xl text-xs cursor-pointer shadow-neon-cyan/15 hover:scale-[1.02] active:scale-95 transition-all"
          >
            <SkipForward className="w-4 h-4 fill-slate-900" />
            <span>เคาะทีละคำสั่ง (CLOCK STEP)</span>
          </button>

          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-4 py-2.5 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl text-xs cursor-pointer active:scale-95 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>รีเซ็ตห้องเครื่อง (RESET)</span>
          </button>
        </div>

        {/* Dynamic Bus State Display */}
        <div className="flex-1 min-w-[200px] bg-cyber-bg/50 p-2.5 px-4 rounded-xl border border-cyber-border/40 text-xs font-mono text-center">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest block mb-0.5">กระแสไฟฟ้าบนรถบัสหลัก (Bus Data Activity)</span>
          {busData ? (
            <span className="text-cyber-cyan font-bold animate-pulse">⚡ {busData}</span>
          ) : (
            <span className="text-slate-600">สแตนด์บาย (Idle)</span>
          )}
        </div>

      </div>

      {/* Grid: CPU board visualization vs Console Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

        {/* Core Visual CPU Board */}
        <div className={`glass-panel p-6 rounded-2xl border border-cyber-border/60 flex flex-col justify-between min-h-[460px] relative overflow-hidden transition-all duration-500 ${
          showBlueprint ? 'lg:col-span-12' : 'lg:col-span-8'
        }`}>

          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-mono uppercase text-slate-500 tracking-wider">
              ชิปประมวลผลซีพียูเสมือน (Interactive CPU Architecture Board)
            </h3>
            <button
              onClick={() => setShowBlueprint(!showBlueprint)}
              className="text-xs font-semibold cursor-pointer px-3 py-1.5 rounded-lg border border-cyber-cyan/30 bg-cyber-cyan/10 text-cyber-cyan hover:bg-cyber-cyan/20 transition-all duration-300 flex items-center gap-1.5"
            >
              <span>{showBlueprint ? '⚙️ แสดงแบบย่อ' : '🔌 แสดงพิมพ์เขียวซีพียู'}</span>
            </button>
          </div>

          <div className={`flex-grow flex flex-col transition-all duration-500 ${
            showBlueprint ? 'lg:grid lg:grid-cols-12 gap-6 items-stretch' : 'gap-4 py-4'
          }`}>

            {/* Left Column: Blueprint */}
            {showBlueprint && (
              <div className="lg:col-span-7 flex flex-col items-center justify-center p-2 relative min-h-[480px] bg-slate-950/20 rounded-2xl border border-slate-800/80">
                {renderCpuBlueprintSVG()}
                <TipCard className="absolute bottom-2 left-2 z-10 max-w-[340px]">
                  <span className="text-cyber-cyan font-semibold">การไหลของกระแสไฟฟ้า:</span> ทดลองกดปุ่ม <span className="text-white font-semibold">เคาะทีละคำสั่ง</span> ด้านบน เพื่อสังเกตการณ์ถอดรหัสบิตและการส่งผ่านข้อมูลบนรถบัส (Buses) ไปยังรีจิสเตอร์และหน่วยคำนวณ ALU ในแต่ละคำสั่งประมวลผลจริง!
                </TipCard>
              </div>
            )}

            {/* Right Column: Board panel */}
            <div className={`flex flex-col justify-between gap-6 ${
              showBlueprint ? 'lg:col-span-5 bg-slate-950/30 p-4 rounded-2xl border border-slate-800/60' : 'py-2'
            }`}>

              {/* Top row: ROM (Instructions) & Program Counter (PC) */}
              <div className="flex justify-between items-center gap-4 bg-cyber-bg/30 p-3 rounded-xl border border-cyber-border/30">

                {/* Program Counter */}
                <div className="p-3 bg-cyber-bg/85 rounded-lg border border-cyber-purple border-dashed text-center min-w-[110px] font-mono shadow-md">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest block">Program Counter</span>
                  <span className="text-lg font-black text-cyber-purple">{regs.PC}</span>
                  <span className="text-[8px] text-slate-400 block mt-0.5">Bin: {regs.PC.toString(2).padStart(3, '0')}</span>
                </div>

                {/* Data Flow arrow */}
                <ArrowRight className="w-5 h-5 text-slate-600 shrink-0" />

                {/* ROM View */}
                <div className="flex-1 min-w-0">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono block mb-1">หน่วยความจำคำสั่ง (ROM Instructions)</span>
                  <div className="flex flex-col gap-1 font-mono text-[11px] max-h-[185px] overflow-y-auto pr-1">
                    {cpuProgram.map((step) => {
                      const isExecuting = regs.PC % cpuProgram.length === step.address;

                      if (programPreset === 'custom') {
                        return (
                          <div
                            key={step.address}
                            className={`flex items-center gap-1.5 p-1 rounded transition-all ${isExecuting
                              ? 'bg-cyber-cyan/15 border border-cyber-cyan/40 scale-[1.01]'
                              : 'border border-slate-800/80 hover:border-slate-700 text-slate-500'
                              }`}
                          >
                            <span className="text-[9px] opacity-60 shrink-0">#{step.address}</span>
                            <input
                              type="text"
                              value={customAsm[step.address] || ''}
                              onChange={(e) => {
                                const next = [...customAsm];
                                next[step.address] = e.target.value;
                                setCustomAsm(next);
                                setRegs({ A: 0, D: 0, PC: 0 });
                                setBusActive('idle');
                                setBusData('');
                              }}
                              placeholder="@0"
                              className="bg-slate-900/90 border border-slate-700 text-white rounded px-1.5 py-0.5 text-[10px] font-mono font-bold focus:outline-none focus:border-cyber-cyan w-20 text-center shrink-0"
                            />
                            <span className="truncate font-sans opacity-85 text-[10px] flex-grow">
                              | {parseAsmText(customAsm[step.address] || '').desc}
                            </span>
                            <span className="text-[8px] font-mono text-cyber-purple font-semibold hidden lg:inline-block shrink-0">
                              [{formatBinary16(asmToBinary16(step.asm))}]
                            </span>
                            <button
                              onClick={() => {
                                const next = [...customAsm];
                                next.splice(step.address, 1);
                                if (next.length === 0) next.push("@0");
                                setCustomAsm(next);
                                handleReset();
                              }}
                              className="text-red-500 hover:text-red-400 p-1 font-sans font-bold text-[10px] shrink-0 cursor-pointer"
                              title="ลบคำสั่งบรรทัดนี้"
                            >
                              🗑️
                            </button>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={step.address}
                          className={`flex items-center gap-2 p-1 px-2.5 rounded transition-all flex-wrap sm:flex-nowrap ${isExecuting
                            ? 'bg-cyber-cyan/15 text-cyber-cyan font-bold border border-cyber-cyan/40 scale-[1.01]'
                            : 'text-slate-500'
                            }`}
                        >
                          <span className="text-[9px] opacity-60">#{step.address}</span>
                          <span className="w-12 truncate">{step.asm}</span>
                          <div className='w-full flex items-center justify-between'>
                            <span className="truncate font-sans opacity-85">| {step.desc}</span>
                            <span className="text-[9px] font-mono font-semibold hidden md:inline-block">
                              {formatBinary16(asmToBinary16(step.asm))}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {programPreset === 'custom' && (
                    <button
                      onClick={() => {
                        const next = [...customAsm, "@0"];
                        setCustomAsm(next);
                        setRegs({ A: 0, D: 0, PC: 0 });
                        setBusActive('idle');
                        setBusData('');
                      }}
                      className="mt-2 flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg border border-dashed border-cyber-cyan/35 bg-cyber-cyan/5 text-cyber-cyan hover:bg-cyber-cyan/15 hover:border-cyber-cyan/50 hover:shadow-neon-cyan/5 transition-all font-sans text-[10.5px] font-bold cursor-pointer active:scale-98"
                    >
                      <span>➕ เพิ่มคำสั่งใหม่ (Add Instruction)</span>
                    </button>
                  )}
                </div>

              </div>

              {/* Middle row: A Register, D Register & ALU */}
              <div className="flex flex-col md:flex-row justify-between items-stretch gap-4 my-2">

                {/* A Register */}
                <div className={`flex-1 p-4 rounded-xl border text-center transition-all duration-300 font-mono ${isAInst || (isCInst && destPart.includes('A'))
                  ? 'bg-cyber-cyan/15 border-cyber-cyan shadow-neon-cyan/10 scale-105'
                  : 'bg-cyber-bg/60 border-slate-800'
                  }`}>
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest block">A-Register (ที่อยู่/ค่าคงที่)</span>
                  <span className="text-2xl font-black text-white">{regs.A}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">{to8BitBin(regs.A)}</span>
                  <span className="text-[8px] bg-cyber-slate/50 p-1 px-2 rounded text-slate-400 font-sans inline-block mt-2">
                    *ทำหน้าที่เก็บพิกัด RAM หรือค่าคงที่
                  </span>
                </div>

                {/* D Register */}
                <div className={`flex-1 p-4 rounded-xl border text-center transition-all duration-300 font-mono ${isCInst && destPart.includes('D')
                  ? 'bg-cyber-pink/15 border-cyber-pink shadow-neon-pink/10 scale-105'
                  : 'bg-cyber-bg/60 border-slate-800'
                  }`}>
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest block">D-Register (หน่วยเก็บบันทึก)</span>
                  <span className="text-2xl font-black text-white">{regs.D}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">{to8BitBin(regs.D)}</span>
                  <span className="text-[8px] bg-cyber-slate/50 p-1 px-2 rounded text-slate-400 font-sans inline-block mt-2">
                    *ทำหน้าที่เก็บคำนวณหลักค้างไว้
                  </span>
                </div>

                {/* The ALU box inside CPU */}
                <div className="flex-1 p-4 rounded-xl border border-cyber-purple bg-cyber-purple/5 text-center flex flex-col justify-between font-mono">
                  <div>
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest block">หน่วย ALU ในซีพียู</span>
                    <span className="text-xs font-bold text-slate-400 block mt-1">Arithmetic unit</span>
                  </div>

                  <div className="my-2.5 p-1 bg-cyber-bg rounded text-xs text-white">
                    {isCInst ? (
                      <span className="text-cyber-green animate-pulse font-bold">กำลังคำนวณ: {compPart}</span>
                    ) : (
                      <span className="text-slate-500">Standby (ALU)</span>
                    )}
                  </div>

                  <span className="text-[8px] text-slate-500 font-sans">
                    คำนวณและประเมินค่า ZR / NG
                  </span>
                </div>

              </div>

              {/* Bottom Row: Connecting dynamic buses */}
              <div className="flex items-center justify-between border-t border-slate-800 pt-3 text-xs font-mono text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-cyber-cyan" />
                  <span>System status: OK</span>
                </div>
                <div>
                  <span>Architecture model: Hack CPU (8-bit modified)</span>
                </div>
              </div>

            </div>

          </div>

        </div>

        {/* Console Log display list */}
        <div className={`flex flex-col gap-4 transition-all duration-500 ${showBlueprint ? 'lg:col-span-12 mt-2' : 'lg:col-span-4'
          }`}>
          <div className={`glass-panel p-4 rounded-2xl border border-cyber-border flex flex-col ${showBlueprint ? 'h-[240px] max-h-[240px]' : 'h-[460px] max-h-[460px]'
            }`}>

            <h4 className="text-xs font-mono uppercase text-slate-400 tracking-widest mb-3 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyber-cyan" />
              <span>ประวัติการทำงาน (Hardware Operations Log)</span>
            </h4>

            {/* The log print screen */}
            <div className={`flex-1 p-3 bg-cyber-bg/90 rounded-xl border border-cyber-border/40 font-mono text-[10px] md:text-xs overflow-y-auto whitespace-pre-wrap leading-relaxed text-slate-300 select-text ${showBlueprint ? 'h-[140px] max-h-[140px]' : 'h-[360px] max-h-[360px]'
              }`}>
              <div className="space-y-2">
                {consoleLogs.map((log, index) => (
                  <div key={index} className={index === 0 ? "text-cyber-cyan font-bold border-l-2 border-cyber-cyan pl-1.5" : "opacity-60 pl-2"}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Thai explanatory pedagogical InfoCard */}
      <InfoCard
        title="Hardware Layer 4 (CPU & Architecture)"
        thaiTitle="สถาปัตยกรรมคอมพิวเตอร์: ผู้ประสานงานสูงสุด CPU"
        metaphor={
          <div className="space-y-2 font-sans">
            <p>
              ถ้าเราคิดว่า **ALU** เป็น **"นักคณิตศาสตร์บ้าพลัง"** (ทำหน้าที่แต่คำนวณ) และ **RAM** เป็น **"ตู้เก็บจดหมายอเนกประสงค์"**
            </p>
            <p>
              **CPU** ก็เปรียบเสมือน **"ผู้จัดการกองละคร"** ที่มือหนึ่งถือสมุดคำสั่งบทละคร (ROM), ปากคอยตะโกนสั่งตู้ความจำ (A และ D) ว่าให้หยิบเอกสารเลขอะไร และตามองดูจังหวะกลอง (PC - Program Counter) ว่าให้แสดงฉากไหนถัดไป
            </p>
            <p>
              หากในสมุดคำสั่งเขียนว่า "กระโดดข้ามฉาก (JUMP)" ผู้จัดการจะสั่งให้กลองข้ามหัวข้อการแสดงในทันที! ทั้งหมดนี้เชื่อมต่อถึงกันด้วยเครือข่ายถนนไฟฟ้าที่คอยขนของไปมาเรียกว่า **Buses** นั่นเอง
            </p>
          </div>
        }
        deepDive={
          <div className="space-y-2 font-sans">
            <p>
              Hack CPU ในวิชาจริง ประมวลผลจากคำสั่งขนาด 16 บิต โดยหากเป็น **A-instruction** (บิตแรกเป็น 0) ซีพียูจะโหลดค่า 15 บิตถัดไปเข้าสู่รีจิสเตอร์ A
            </p>
            <p>
              แต่หากเป็น **C-instruction** (บิตแรกเป็น 1) บิตควบคุมที่เหลือจะถูกป้อนเป็นสัญญาณเข้าสู่พอร์ต `zx, nx, zy, ny, f, no` ของ ALU โดยตรงเพื่อประมวลผลคำนวณค่า แล้วเลือกว่าจะเขียนบันทึกลงไปที่ A, D หรือ M (RAM) ปลายทางตามบิตปลายทาง (Destination bits)
            </p>
            <p className="text-xs text-slate-400">
              * ความรู้เพิ่มเติม: บิตกระโดด (Jump bits) ท้ายสุดจะนำเอาสัญญาณ flag `zr` และ `ng` จาก ALU ไปตรวจสอบเงื่อนไขในช่องตรรกะ เพื่อควบคุมขาบันทึก (LOAD) ของชิป **Program Counter (PC)** ว่าจะรันแถวต่อไป หรือกระโดดเปลี่ยนตำแหน่ง PC = A
            </p>
          </div>
        }
      />
    </div>
  );
};
