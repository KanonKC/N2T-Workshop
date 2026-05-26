import React, { useState } from 'react';
import { InfoCard } from '../InfoCard';
import { ArrowRight, Code, Cpu, Play, Terminal } from 'lucide-react';
import { parseMarkdown } from '../../utils/markdown';

interface CodePreset {
  title: string;
  thaiTitle: string;
  blocks: {
    jack: string[];
    vm: string[];
    asm: string[];
    binary: string[];
  };
  hoverMap: Record<number, { vm: number[]; asm: number[]; bin: number[] }>;
  explainMap: Record<number, string>;
}

export const Layer5_Software: React.FC = () => {
  const [selectedProg, setSelectedProg] = useState<string>('ADD');
  const [activeJackLine, setActiveJackLine] = useState<number | null>(null);
  const [isCompiling, setIsCompiling] = useState<boolean>(false);
  const [compileStep, setCompileStep] = useState<number>(-1);

  const programs: Record<string, CodePreset> = {
    ADD: {
      title: "Simple Addition",
      thaiTitle: "โปรแกรมบวกเลขสองจำนวน",
      blocks: {
        jack: [
          "// ภาษาคน (Jack)",
          "let x = 12;",
          "let y = 5;",
          "let sum = x + y;"
        ],
        vm: [
          "// ภาษาจำลองสแต็ก (VM)",
          "push 12",
          "pop x",
          "push 5",
          "pop y",
          "push x",
          "push y",
          "add",
          "pop sum"
        ],
        asm: [
          "// ภาษาประกอบ (Assembly)",
          "@12",
          "D=A",
          "@x",
          "M=D",
          "@5",
          "D=A",
          "@y",
          "M=D",
          "@x",
          "D=M",
          "@y",
          "D=D+M",
          "@sum",
          "M=D"
        ],
        binary: [
          "// รหัสฐานสองของเกตไฟฟ้า",
          "0000000000001100",
          "1110110000010000",
          "0000000000010000",
          "1110001100001000",
          "0000000000000101",
          "1110110000010000",
          "0000000000010001",
          "1110001100001000",
          "0000000000010000",
          "1111110000010000",
          "0000000000010001",
          "1111000010010000",
          "0000000000010010",
          "1110001100001000"
        ]
      },
      hoverMap: {
        1: { vm: [1, 2], asm: [1, 2, 3, 4], bin: [1, 2, 3, 4] },
        2: { vm: [3, 4], asm: [5, 6, 7, 8], bin: [5, 6, 7, 8] },
        3: { vm: [5, 6, 7, 8], asm: [9, 10, 11, 12, 13, 14], bin: [9, 10, 11, 12, 13, 14] }
      },
      explainMap: {
        1: "บรรทัดนี้ในระดับสูงหมายถึง 'ตั้งค่าตัวแปร X ให้เท่ากับ 12' ในระดับต่ำจะต้องโหลดเลข 12 ผ่าน A-Register แล้วนำค่าเก็บไว้ที่ M ของตัวแปร X",
        2: "บรรทัดนี้หมายถึง 'ตั้งค่าตัวแปร Y ให้เท่ากับ 5' ภาษาแอสเซมบลีจึงโหลดค่า 5 แล้วสั่งย้ายไปเก็บที่แรมบล็อกของ Y",
        3: "นี่คือหัวใจของการคำนวณ! ระบบจะนำข้อมูลของ X และ Y มาวางบนพื้นที่จำลองสแต็กในระดับ VM แล้วโหลดข้อมูล X ลงกล่อง D โหลดข้อมูล Y มาหาค่ารวมผ่าน ALU (D=D+M) จากนั้นค่อยป๊อปเขียนเก็บผลรวมไว้ที่ตัวแปร sum"
      }
    },
    IF: {
      title: "Conditional Check",
      thaiTitle: "โปรแกรมตรวจสอบเงื่อนไข (if-else)",
      blocks: {
        jack: [
          "// ภาษาคน (Jack)",
          "if (x > 0) {",
          "  let y = 1;",
          "} else {",
          "  let y = 2;",
          "}"
        ],
        vm: [
          "// ภาษาจำลองสแต็ก (VM)",
          "push x",
          "push 0",
          "gt",
          "if-goto IF_TRUE",
          "goto IF_FALSE",
          "label IF_TRUE",
          "push 1",
          "pop y",
          "goto IF_END",
          "label IF_FALSE",
          "push 2",
          "pop y",
          "label IF_END"
        ],
        asm: [
          "// ภาษาประกอบ (Assembly)",
          "@x",
          "D=M",
          "@IF_TRUE",
          "D;JGT",
          "@IF_FALSE",
          "0;JMP",
          "(IF_TRUE)",
          "@1",
          "D=A",
          "@y",
          "M=D",
          "@IF_END",
          "0;JMP",
          "(IF_FALSE)",
          "@2",
          "D=A",
          "@y",
          "M=D",
          "(IF_END)"
        ],
        binary: [
          "// รหัสฐานสองของเกตไฟฟ้า",
          "0000000000010000",
          "1111110000010000",
          "0000000000000111",
          "1110001100000001",
          "0000000000001110",
          "1110101010000111",
          "// (ฉลากสัญลักษณ์)",
          "0000000000000001",
          "1110110000010000",
          "0000000000010001",
          "1110001100001000",
          "0000000000010011",
          "1110101010000111",
          "// (ฉลากสัญลักษณ์)",
          "0000000000000010",
          "1110110000010000",
          "0000000000010001",
          "1110001100001000",
          "// (จบวงรอบ)"
        ]
      },
      hoverMap: {
        1: { vm: [1, 2, 3, 4, 5], asm: [1, 2, 3, 4, 5, 6], bin: [1, 2, 3, 4, 5, 6] },
        2: { vm: [6, 7, 8, 9], asm: [7, 8, 9, 10, 11, 12, 13], bin: [7, 8, 9, 10, 11, 12] },
        4: { vm: [10, 11, 12, 13], asm: [14, 15, 16, 17, 18, 19], bin: [14, 15, 16, 17, 18] }
      },
      explainMap: {
        1: "ถ้า X มากกว่า 0 ในระดับสูง จะถูกถอดรหัสในระดับล่างเป็นการเปรียบเทียบบิต X ในกล่องความจำด้วย ALU หากมากกว่า 0 (JGT) จริง ให้ผู้จัดการสั่ง Program Counter (PC) กระโดดข้ามฉากละครไปทำที่พิกัด IF_TRUE ทันที!",
        2: "บล็อกภายในวงเล็บปีกกา if-true ทำการโหลดค่า 1 เพื่อเก็บไว้ที่ RAM ตำแหน่งตัวแปร Y จากนั้นกระโดดข้ามเพื่อป้องกันไม่ให้ไปรันโค้ดส่วน else",
        4: "บล็อกส่วน else จะเริ่มทำงานก็ต่อเมื่อเงื่อนไขแรกเป็นเท็จ โดยตัวแปลภาษาเขียนค่า 2 ลงตำแหน่งตัวแปร Y ในแรมแทน"
      }
    }
  };

  const handleRunCompile = () => {
    setIsCompiling(true);
    setCompileStep(0);

    // Beautiful step-by-step trigger sequence
    const intervals = [1000, 2000, 3000];
    
    intervals.forEach((time, index) => {
      setTimeout(() => {
        setCompileStep(index + 1);
        if (index === intervals.length - 1) {
          setIsCompiling(false);
        }
      }, time);
    });
  };

  const activePreset = programs[selectedProg];

  return (
    <div className="flex flex-col gap-6">
      
      {/* Upper select program & compile control */}
      <div className="glass-panel p-4 rounded-2xl border border-cyber-border/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-mono text-slate-400 uppercase tracking-wider font-sans block">เลือกตัวอย่างโค้ดคน:</label>
          <select
            value={selectedProg}
            onChange={(e) => {
              setSelectedProg(e.target.value);
              setCompileStep(-1);
              setActiveJackLine(null);
            }}
            className="bg-cyber-bg border border-cyber-border rounded-xl px-4 py-2 text-xs font-bold text-cyber-cyan tracking-wider font-sans cursor-pointer focus:outline-none"
          >
            <option value="ADD">บวกเลขคณิตธรรมดา (Add program)</option>
            <option value="IF">ตัวเปรียบเทียบเงื่อนไข (If-Else structure)</option>
          </select>
        </div>

        <button
          onClick={handleRunCompile}
          disabled={isCompiling}
          className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold tracking-wider cursor-pointer transition-all duration-300 ${
            isCompiling 
              ? 'bg-slate-800 text-slate-600 border border-transparent' 
              : 'bg-cyber-cyan text-slate-900 shadow-neon-cyan/20 hover:scale-[1.01] active:scale-95'
          }`}
        >
          <Play className="w-4 h-4 fill-slate-900" />
          <span>เริ่มกระบวนการแปลภาษาโค้ด (COMPILE NOW)</span>
        </button>
      </div>

      {/* The 4-column visually mapped translator screen */}
      <div className="glass-panel p-5 rounded-2xl border border-cyber-border/60 relative overflow-hidden">
        <h3 className="text-xs font-mono uppercase text-slate-500 tracking-wider mb-5">
          ตัวดักจับสถานะโค้ดไขว้ระดับ (Cross-Layer Compiler Code Tracer)
        </h3>

        {/* Dynamic educational feedback */}
        <div className="mb-6 p-4 rounded-xl border border-dashed text-xs bg-cyber-bg/30 border-cyber-cyan/30 text-slate-300 min-h-[50px] font-sans">
          {activeJackLine && activePreset.explainMap[activeJackLine] ? (
            <div className="space-y-1">
              <span className="font-bold text-cyber-cyan">🔍 วิเคราะห์การแปลงโค้ดจากภาษา Jack บรรทัดที่ {activeJackLine}:</span>
              <p>{parseMarkdown(activePreset.explainMap[activeJackLine])}</p>
            </div>
          ) : isCompiling ? (
            <span className="text-cyber-purple font-bold animate-pulse">
              {compileStep === 0 && "⚙️ [ขั้นที่ 1/3] กำลังสแกนโค้ดสัญลักษณ์และแปลงสู่ภาษาจำลองสแต็ก..."}
              {compileStep === 1 && "⚙️ [ขั้นที่ 2/3] แปลงจากระดับ VM สู่อักขระ Assembly..."}
              {compileStep === 2 && "⚙️ [ขั้นที่ 3/3] แอสเซมเบลอร์ทำการแปลงโค้ดเป้าหมายสู่เลขสัญญาณไฟฟ้าฐานสอง 16 บิต!"}
            </span>
          ) : (
            <span className="text-slate-400">
              {parseMarkdown("👉 **คำแนะนำ:** ลองขยับเมาส์มาวางทาบ (Hover) บริเวณเส้นบรรทัดโค้ดภาษาคน (ช่อง Jack ซ้ายสุด) เพื่อดูสายสัมพันธ์การไหลของบิต และการรันไฟฟ้าแปลระดับชั้นต่อชั้นลงไปหาเลข 0 และ 1")}
            </span>
          )}
        </div>

        {/* 4 columns layout flex */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch font-mono text-[10px] md:text-xs">
          
          {/* Column 1: Jack Code */}
          <div className={`p-3 rounded-xl border transition-all duration-500 ${
            compileStep >= 0 || compileStep === -1 ? 'bg-cyber-slate/30 border-cyber-cyan/30' : 'opacity-20 border-slate-900 bg-transparent'
          }`}>
            <h4 className="text-[10px] font-bold text-cyber-cyan uppercase tracking-widest border-b border-cyber-cyan/20 pb-2 mb-3 flex items-center gap-1">
              <Code className="w-3.5 h-3.5" />
              <span>1. Jack Language</span>
            </h4>
            
            <div className="space-y-2">
              {activePreset.blocks.jack.map((line, idx) => {
                const isHovered = activeJackLine === idx;
                const isHeading = line.startsWith("//");
                
                return (
                  <div
                    key={idx}
                    onMouseEnter={() => !isHeading && setActiveJackLine(idx)}
                    onMouseLeave={() => setActiveJackLine(null)}
                    className={`p-1.5 rounded transition-all ${
                      isHeading 
                        ? 'text-slate-500 font-sans' 
                        : isHovered 
                          ? 'bg-cyber-cyan/15 text-white font-bold border-l-2 border-cyber-cyan pl-2' 
                          : 'text-slate-300 hover:bg-cyber-slate/20 pl-2 cursor-pointer'
                    }`}
                  >
                    {line}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 2: VM Code */}
          <div className={`p-3 rounded-xl border transition-all duration-500 ${
            compileStep >= 1 || compileStep === -1 ? 'bg-cyber-slate/30 border-cyber-purple/30' : 'opacity-20 border-slate-900 bg-transparent'
          }`}>
            <h4 className="text-[10px] font-bold text-cyber-purple uppercase tracking-widest border-b border-cyber-purple/20 pb-2 mb-3 flex items-center gap-1">
              <ArrowRight className="w-3.5 h-3.5 text-cyber-purple" />
              <span>2. Virtual Machine</span>
            </h4>
            
            <div className="space-y-1.5">
              {activePreset.blocks.vm.map((line, idx) => {
                const isHeading = line.startsWith("//");
                // Check if this VM line corresponds to hovered Jack line
                const isMapped = activeJackLine !== null && activePreset.hoverMap[activeJackLine]?.vm.includes(idx);
                
                return (
                  <div
                    key={idx}
                    className={`p-1.5 rounded transition-all ${
                      isHeading 
                        ? 'text-slate-500 font-sans' 
                        : isMapped 
                          ? 'bg-cyber-purple/15 text-cyber-purple font-bold border-l-2 border-cyber-purple pl-2 scale-[1.01]' 
                          : 'text-slate-400 pl-2'
                    }`}
                  >
                    {line}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 3: Assembly Code */}
          <div className={`p-3 rounded-xl border transition-all duration-500 ${
            compileStep >= 2 || compileStep === -1 ? 'bg-cyber-slate/30 border-cyber-pink/30' : 'opacity-20 border-slate-900 bg-transparent'
          }`}>
            <h4 className="text-[10px] font-bold text-cyber-pink uppercase tracking-widest border-b border-cyber-pink/20 pb-2 mb-3 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-cyber-pink animate-pulse" />
              <span>3. Assembly (ASM)</span>
            </h4>
            
            <div className="space-y-1">
              {activePreset.blocks.asm.map((line, idx) => {
                const isHeading = line.startsWith("//");
                const isMapped = activeJackLine !== null && activePreset.hoverMap[activeJackLine]?.asm.includes(idx);
                
                return (
                  <div
                    key={idx}
                    className={`p-1 rounded transition-all ${
                      isHeading 
                        ? 'text-slate-500 font-sans' 
                        : isMapped 
                          ? 'bg-cyber-pink/15 text-cyber-pink font-bold border-l-2 border-cyber-pink pl-2 scale-[1.01]' 
                          : 'text-slate-400 pl-2'
                    }`}
                  >
                    {line}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 4: Binary Code */}
          <div className={`p-3 rounded-xl border transition-all duration-500 ${
            compileStep >= 3 || compileStep === -1 ? 'bg-cyber-slate/30 border-cyber-green/30' : 'opacity-20 border-slate-900 bg-transparent'
          }`}>
            <h4 className="text-[10px] font-bold text-cyber-green uppercase tracking-widest border-b border-cyber-green/20 pb-2 mb-3 flex items-center gap-1">
              <Terminal className="w-3.5 h-3.5 text-cyber-green" />
              <span>4. Hack Binary</span>
            </h4>
            
            <div className="space-y-1">
              {activePreset.blocks.binary.map((line, idx) => {
                const isHeading = line.startsWith("//");
                const isMapped = activeJackLine !== null && activePreset.hoverMap[activeJackLine]?.bin.includes(idx);
                
                return (
                  <div
                    key={idx}
                    className={`p-1 rounded transition-all ${
                      isHeading 
                        ? 'text-slate-500 font-sans' 
                        : isMapped 
                          ? 'bg-cyber-green/15 text-cyber-green font-bold border-l-2 border-cyber-green pl-2 scale-[1.01]' 
                          : 'text-slate-500 pl-2'
                    }`}
                  >
                    {line}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

      {/* Thai localized pedagogical InfoCard */}
      <InfoCard
        title="Software Layer 5 (Compilers & VM)"
        thaiTitle="เมื่อภาษาโปรแกรมกลายเป็นไฟฟ้า: วิทยากลของซอฟต์แวร์"
        metaphor={
          <div className="space-y-2 font-sans">
            <p>
              ถ้ากระแสสัญญาณไฟฟ้าฐานสอง 16 บิตเปรียบเหมือน **"ตัวอักษรอียิปต์โบราณ"** (โบราณ ซับซ้อน ไม่มีใครพกมานั่งคุยเล่น)
            </p>
            <p>
              การรันโปรแกรมระบบคอมพิวเตอร์ก็ต้องการทีมล่ามแปลภาษา 3 ขั้นตอน:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>**Compiler** ทำหน้าที่จับประโยคสนทนาระดับสูงภาษาคน (Jack) แปลย่อยลงมาเป็นโครงคำสั่งกึ่งสำเร็จรูปของหุ่นยนต์ตัวแทน (**Virtual Machine - VM**)</li>
              <li>**VM Translator** คัดลอกสูตรสแต็กของหุ่นยนต์ตัวแทนแปลงไปเป็นพจนานุกรมอักขระช่างไฟฟ้า (**Assembly**)</li>
              <li>**Assembler** พลิกตำราสัญลักษณ์ของช่างไฟสับให้กลายเป็นแผงรหัสไฟฟ้าตัวเลข 0 และ 1 ส่งผ่านสายรับสัญญาณใน CPU ต่อไป!</li>
            </ul>
          </div>
        }
        deepDive={
          <div className="space-y-2 font-sans">
            <p>
              สถาปัตยกรรมซอฟต์แวร์ของ Nand to Tetris ใช้ภาษาเชิงวัตถุอย่างง่ายชื่อ **Jack** ซึ่งจะถูกคอมไพล์ลงไปหา **VM intermediate code** ก่อนเพื่อความสะดวกในการพอร์ตโครงสร้างระบบ (Multi-platform execution)
            </p>
            <p>
              จากนั้น **Assembler** จะแปลงอักขระสัญลักษณ์แอสเซมบลีเช่น `@12` ไปเป็นรหัสไฟฟ้า 16 บิต โดยหากเป็น A-instruction จะเริ่มด้วยหลักศูนย์ `0000000000001100` หรือ C-instruction ที่ควบคุม ALU จะเริ่มด้วยหลักหนึ่ง `111...` เสมอ
            </p>
            <p className="text-xs text-slate-400">
              * ความรู้เพิ่มเติม: งานแปลภาษานี้เป็นหัวใจของครึ่งหลังของโปรเจกต์ (Project 7 - 11) ซึ่งนักเรียนมักใช้ภาษาไพธอน (Python) หรือภาษาจาวา (Java) ในการเขียนตัวแยกโครงสร้างไวยากรณ์ (Syntax Analyzer) และตัวสร้างคำรหัสบิตเป้าหมาย
            </p>
          </div>
        }
      />
    </div>
  );
};
