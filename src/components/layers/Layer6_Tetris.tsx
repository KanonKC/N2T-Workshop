import React, { useState, useEffect, useRef } from 'react';
import { InfoCard } from '../InfoCard';
import { Gamepad2, Play, RefreshCw, Keyboard, ShieldAlert, Activity } from 'lucide-react';

const SHAPES = [
  [[1, 1, 1, 1]], // I
  [[1, 1, 1], [0, 1, 0]], // T
  [[1, 1, 1], [1, 0, 0]], // L
  [[1, 1], [1, 1]], // O
  [[1, 1, 0], [0, 1, 1]], // Z
];

const COLORS = [
  '#06b6d4', // Cyan
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#f59e0b', // Amber
  '#10b981', // Green
];

export const Layer6_Tetris: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  
  // Real-time computing telemetry
  const [cpuInstructions, setCpuInstructions] = useState<number>(0);
  const [nandTransitions, setNandTransitions] = useState<number>(0);
  const [keyboardReg, setKeyboardReg] = useState<number>(0);
  const [lastKeyPressed, setLastKeyPressed] = useState<string>('NONE');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const requestRef = useRef<number | null>(null);

  // Game board states
  const grid = useRef<number[][]>(Array(20).fill(null).map(() => Array(10).fill(0)));
  const currentPiece = useRef<{ shape: number[][]; color: string; x: number; y: number } | null>(null);
  const dropCounter = useRef<number>(0);
  const lastTime = useRef<number>(0);

  // CPU instructions accumulator loop
  useEffect(() => {
    let timer: any = null;
    if (isPlaying && !isGameOver) {
      // In the real Hack computer, screen refreshes and keyboard polling runs a loop.
      // We simulate ~25,000 instructions executed per 100ms
      timer = setInterval(() => {
        setCpuInstructions(prev => {
          const added = Math.floor(Math.random() * 8000) + 22000;
          setNandTransitions(n => n + added * 1240); // multiply by total simulated NAND gates
          return prev + added;
        });
      }, 100);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, isGameOver]);

  const spawnPiece = () => {
    const idx = Math.floor(Math.random() * SHAPES.length);
    currentPiece.current = {
      shape: SHAPES[idx],
      color: COLORS[idx],
      x: 3,
      y: 0,
    };

    // Game over check
    if (checkCollision()) {
      setIsGameOver(true);
      setIsPlaying(false);
    }
  };

  const checkCollision = () => {
    if (!currentPiece.current) return false;
    const { shape, x, y } = currentPiece.current;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          const nextX = x + c;
          const nextY = y + r;
          if (nextX < 0 || nextX >= 10 || nextY >= 20) return true;
          if (nextY >= 0 && grid.current[nextY][nextX]) return true;
        }
      }
    }
    return false;
  };

  const mergePiece = () => {
    if (!currentPiece.current) return;
    const { shape, x, y, color } = currentPiece.current;
    
    // Convert hex color to index
    const colorIdx = COLORS.indexOf(color) + 1;

    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (shape[r][c]) {
          if (y + r >= 0) {
            grid.current[y + r][x + c] = colorIdx;
          }
        }
      }
    }
  };

  const clearLines = () => {
    let cleared = 0;
    for (let r = 20 - 1; r >= 0; r--) {
      if (grid.current[r].every(val => val > 0)) {
        grid.current.splice(r, 1);
        grid.current.unshift(Array(10).fill(0));
        cleared++;
        r++; // check same row again
      }
    }
    if (cleared > 0) {
      setScore(prev => prev + cleared * 100);
      // Spike instructions count representing heavy graphics update
      setCpuInstructions(prev => prev + 15000);
      setNandTransitions(n => n + 15000 * 1240);
    }
  };

  const drop = () => {
    if (!currentPiece.current) return;
    currentPiece.current.y++;
    if (checkCollision()) {
      currentPiece.current.y--;
      mergePiece();
      clearLines();
      spawnPiece();
    }
    dropCounter.current = 0;
  };

  const move = (dir: number) => {
    if (!currentPiece.current || !isPlaying) return;
    currentPiece.current.x += dir;
    if (checkCollision()) {
      currentPiece.current.x -= dir;
    }
    
    // CPU telemetry spike representing input interrupt
    setCpuInstructions(prev => prev + 1200);
  };

  const rotate = () => {
    if (!currentPiece.current || !isPlaying) return;
    const shape = currentPiece.current.shape;
    const nextShape = Array(shape[0].length).fill(null).map((_, c) => 
      Array(shape.length).fill(null).map((_, r) => shape[shape.length - 1 - r][c])
    );
    const oldShape = currentPiece.current.shape;
    currentPiece.current.shape = nextShape;
    if (checkCollision()) {
      currentPiece.current.shape = oldShape;
    }
    setCpuInstructions(prev => prev + 1800);
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Grid Lines (retro style)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 24, 0);
      ctx.lineTo(i * 24, 480);
      ctx.stroke();
    }
    for (let j = 0; j <= 20; j++) {
      ctx.beginPath();
      ctx.moveTo(0, j * 24);
      ctx.lineTo(240, j * 24);
      ctx.stroke();
    }

    // Draw merged blocks
    for (let r = 0; r < 20; r++) {
      for (let c = 0; c < 10; c++) {
        if (grid.current[r][c] > 0) {
          ctx.fillStyle = COLORS[grid.current[r][c] - 1];
          ctx.shadowColor = COLORS[grid.current[r][c] - 1];
          ctx.shadowBlur = 4;
          ctx.fillRect(c * 24 + 1, r * 24 + 1, 22, 22);
          ctx.shadowBlur = 0; // reset
        }
      }
    }

    // Draw current active falling piece
    if (currentPiece.current) {
      ctx.fillStyle = currentPiece.current.color;
      ctx.shadowColor = currentPiece.current.color;
      ctx.shadowBlur = 10;
      const { shape, x, y } = currentPiece.current;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c]) {
            ctx.fillRect((x + c) * 24 + 1, (y + r) * 24 + 1, 22, 22);
          }
        }
      }
      ctx.shadowBlur = 0;
    }
  };

  const update = (time = 0) => {
    const deltaTime = time - lastTime.current;
    lastTime.current = time;

    dropCounter.current += deltaTime;
    if (dropCounter.current > 1000) {
      drop();
    }

    draw();
    requestRef.current = requestAnimationFrame(update);
  };

  const handleStartGame = () => {
    grid.current = Array(20).fill(null).map(() => Array(10).fill(0));
    setScore(0);
    setIsGameOver(false);
    setIsPlaying(true);
    setCpuInstructions(0);
    setNandTransitions(0);
    spawnPiece();
    lastTime.current = performance.now();
    requestRef.current = requestAnimationFrame(update);
  };

  const handleStopGame = () => {
    setIsPlaying(false);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
  };

  // Keyboard layout polling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || isGameOver) return;
      
      let ascii = 0;
      switch (e.key) {
        case 'ArrowLeft':
          move(-1);
          ascii = 130; // Hack keyboard code for left
          setLastKeyPressed('LEFT');
          break;
        case 'ArrowRight':
          move(1);
          ascii = 132; // Hack code for right
          setLastKeyPressed('RIGHT');
          break;
        case 'ArrowDown':
          drop();
          ascii = 133; // Hack code for down
          setLastKeyPressed('DOWN');
          break;
        case 'ArrowUp':
          rotate();
          ascii = 131; // Hack code for up/rotate
          setLastKeyPressed('ROTATE');
          break;
        case ' ':
          // Hard drop
          while (!checkCollision()) {
            currentPiece.current!.y++;
          }
          currentPiece.current!.y--;
          mergePiece();
          clearLines();
          spawnPiece();
          ascii = 32; // ASCII for Space
          setLastKeyPressed('DROP');
          break;
        default:
          return; // ignore non-controls
      }
      
      setKeyboardReg(ascii);
      e.preventDefault();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPlaying, isGameOver]);

  return (
    <div className="flex flex-col gap-6">
      
      {/* Play banner */}
      {!isPlaying && (
        <div className="glass-panel p-6 rounded-2xl border border-cyber-cyan flex flex-col sm:flex-row items-center justify-between gap-6 shadow-neon-cyan/5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-cyber-cyan/15 text-cyber-cyan rounded-xl">
              <Gamepad2 className="w-8 h-8 animate-bounce" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-sans">พร้อมหรือยังที่จะเปิดระบบประมวลผลสูงสุด?</h3>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                คลิกปุ่มด้านขวาเพื่อเปิดหน้าจอจำลอง Hack Screen (Address 16384) แล้วลองควบคุมเกตด้วยคีย์บอร์ด
              </p>
            </div>
          </div>
          
          <button
            onClick={handleStartGame}
            className="flex items-center gap-2 px-6 py-3 bg-cyber-cyan text-slate-900 font-extrabold rounded-xl text-sm shadow-neon-cyan/20 cursor-pointer hover:scale-105 active:scale-95 transition-all self-stretch sm:self-auto justify-center"
          >
            <Play className="w-4 h-4 fill-slate-900 shrink-0" />
            <span>เริ่มเกมแอปพลิเคชัน (LAUNCH GAME)</span>
          </button>
        </div>
      )}

      {/* Grid: Canvas game layout vs Telemetry counter */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Game screen viewport box */}
        <div className="lg:col-span-6 glass-panel p-6 rounded-2xl border border-cyber-border/60 flex flex-col items-center justify-center relative min-h-[460px]">
          {isPlaying ? (
            <div className="flex flex-col items-center">
              <canvas
                ref={canvasRef}
                width={240}
                height={480}
                className="border-2 border-cyber-cyan/60 rounded-xl bg-cyber-bg/90 shadow-neon-cyan/10"
              />
              
              <div className="mt-4 flex gap-4 text-xs font-sans text-slate-400 select-none">
                <span>⬅️ ➡️ เคลื่อนซ้ายขวา</span>
                <span>|</span>
                <span>⬆️ หมุนบล็อก</span>
                <span>|</span>
                <span>Space ดรอปเร่งด่วน</span>
              </div>
            </div>
          ) : isGameOver ? (
            <div className="text-center space-y-4">
              <ShieldAlert className="w-16 h-16 text-cyber-pink mx-auto animate-pulse" />
              <div>
                <h4 className="text-xl font-black text-white font-sans">จบเกม (GAME OVER)</h4>
                <p className="text-xs text-slate-400 mt-1 font-mono">Score: {score} | Completed Instructions: {cpuInstructions.toLocaleString()}</p>
              </div>
              <button
                onClick={handleStartGame}
                className="flex items-center gap-2 px-5 py-2.5 bg-cyber-purple text-white font-bold rounded-xl text-xs mx-auto cursor-pointer active:scale-95 transition-all shadow-neon-purple/20"
              >
                <RefreshCw className="w-4 h-4 shrink-0" />
                <span>เล่นใหม่อีกครั้ง (REPLAY)</span>
              </button>
            </div>
          ) : (
            <div className="text-center text-slate-500 py-20 font-sans">
              <Gamepad2 className="w-12 h-12 mx-auto text-slate-700 mb-3" />
              <span>[รอการเริ่มแอปพลิเคชันเพื่อแปลงสัญญาณจอภาพ]</span>
            </div>
          )}
        </div>

        {/* Dynamic hardware Telemetry Dashboard */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          
          {/* Real-time signals counters */}
          <div className="glass-panel p-5 rounded-2xl border border-cyber-border flex flex-col gap-4">
            <h4 className="text-xs font-mono uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
              <Activity className="w-4.5 h-4.5 text-cyber-pink shrink-0 animate-pulse" />
              <span>ข้อมูลการรันของเครื่องเสมือน (Real-Time Hardware Telemetry)</span>
            </h4>

            <div className="grid grid-cols-2 gap-4">
              {/* CPU Instructions */}
              <div className="p-3 bg-cyber-bg/50 border border-slate-800 rounded-xl font-mono">
                <span className="text-[9px] text-slate-500 block uppercase">คำสั่ง CPU ที่ประมวลผลไปแล้ว</span>
                <span className="text-xl font-extrabold text-white block mt-0.5">{cpuInstructions.toLocaleString()} Instructions</span>
                <span className="text-[8px] text-slate-400 block mt-1">~250,000 instructions / sec</span>
              </div>

              {/* NAND transitions */}
              <div className="p-3 bg-cyber-bg/50 border border-slate-800 rounded-xl font-mono">
                <span className="text-[9px] text-slate-500 block uppercase">รอบการขยับสวิตช์ NAND gate</span>
                <span className="text-xl font-extrabold text-cyber-cyan block mt-0.5">{nandTransitions.toLocaleString()} flips</span>
                <span className="text-[8px] text-slate-400 block mt-1">อ้างอิงจากเกตจำลอง 1,240 ชิ้น</span>
              </div>
            </div>
          </div>

          {/* Keyboard input RAM memory check */}
          <div className="glass-panel p-5 rounded-2xl border border-cyber-border flex flex-col gap-4">
            <h4 className="text-xs font-mono uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
              <Keyboard className="w-4.5 h-4.5 text-cyber-purple shrink-0" />
              <span>ช่องดักสัญญาณการกดปุ่ม (RAM Address 24576 - Keyboard Register)</span>
            </h4>

            <div className="flex items-center justify-between bg-cyber-bg/50 p-4 rounded-xl border border-slate-800 font-mono">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">ปุ่มคีย์บอร์ดที่กดล่าสุด</span>
                <span className="text-lg font-black text-cyber-purple">{lastKeyPressed}</span>
              </div>

              <div className="w-px h-10 bg-slate-800" />

              <div className="text-right">
                <span className="text-[10px] text-slate-500 block uppercase">รหัสสวิตช์ RAM[24576]</span>
                <span className="text-2xl font-black text-cyber-cyan">{keyboardReg}</span>
                <span className="text-[8px] text-slate-400 block mt-0.5">Bin: {keyboardReg.toString(2).padStart(8, '0')}</span>
              </div>
            </div>
          </div>

          {/* Quick Stats Score inside Game */}
          <div className="glass-panel p-5 rounded-2xl border border-cyber-border/60 flex items-center justify-between font-mono">
            <div>
              <span className="text-[9px] text-slate-500 uppercase tracking-widest block">คะแนนการเล่น (GAME SCORE)</span>
              <span className="text-2xl font-black text-white">{score}</span>
            </div>
            {isPlaying && (
              <button
                onClick={handleStopGame}
                className="px-4 py-2 border border-cyber-pink/50 text-cyber-pink hover:bg-cyber-pink/10 rounded-xl text-xs font-bold font-mono cursor-pointer active:scale-95 transition-all"
              >
                หยุดเกมชั่วคราว
              </button>
            )}
          </div>

        </div>

      </div>

      {/* Thai localized pedagogical InfoCard */}
      <InfoCard
        title="Software Layer 6 (Applications)"
        thaiTitle="ยอดสูงสุดของวิญญาณเครื่อง: เล่นเกม Tetris"
        metaphor={
          <div className="space-y-2 font-sans">
            <p>
              เราเดินทางจากฝุ่นไฟฟ้าจนมาถึงดินแดนสุดท้ายแล้ว! เมื่อคุณเล่นเกมบนหน้าจอ ทุกคีย์บอร์ดที่คุณขยับขวา-ซ้าย ไม่ใช่แค่ภาพลอยขึ้นมาดื้อๆ
            </p>
            <p>
              แต่เพราะคีย์บอร์ดส่งสัญญาณความร้อนเข้าไปล็อกหน่วยความจำช่องเลข **RAM[24576]** จากนั้นตัวแปลโค้ด (Layer 5) คอยเฝ้าจับตามองค่าตัวเลขนี้ เพื่อสั่งห้องเครื่อง (Layer 4 CPU) เอาไปป้อนสูตรให้ตัวคิดเลข (Layer 2 ALU) สลับสวิตช์ไฟไปมานับล้านๆ หน (Layer 3 & 1) เพื่อปัดภาพจุดสี pixel ขยับบล็อกสีเหลืองขยับเลื่อนไปด้านขวาบนหน้าจอ
            </p>
            <p className="font-bold text-cyber-cyan">
              นี่แหละคือวิถีแห่งการประกอบคอมพิวเตอร์จากความว่างเปล่า จากผงทรายสู่ภาพหน้าจอยอดประมวลผล!
            </p>
          </div>
        }
        deepDive={
          <div className="space-y-2 font-sans">
            <p>
              ในระบบเครื่องคอมพิวเตอร์ Hack ดั้งเดิม หน้าจอประมวลผลขนาด 512x256 พิกเซลจะใช้พื้นที่แรมจำนวน 8K ตัวอักษรบิต (RAM addresses 16384 ถึง 24575) โดยพิกเซลแต่ละจุดจะดึงสถานะบิตไฟกระพริบโดยตรง
            </p>
            <p>
              ตัวแปลภาษา Jack จะเรียกชุดคำสั่งห้องสมุดระบบบิลต์อิน (`Screen.drawRectangle` หรือ `Memory.peek`) เพื่อเขียนและอ่านบิตในแรมเหล่านั้น โดยประสานงานกับแป้นพิมพ์ที่ดัก ASCII อยู่ที่ address 24576 เสมอ
            </p>
            <p className="text-xs text-slate-400">
              * ความรู้เพิ่มเติม: หลักสูตร Nand to Tetris ประสบความสำเร็จอย่างสูงเพราะใช้เวลาเพียง 12 โปรเจ็กต์สั้นๆ แต่ทลายความลึกลับของคอมพิวเตอร์ลงจนหมดสิ้น ทำให้นักเรียนเข้าใจได้ลึกซึ้งว่า ซอฟต์แวร์ไม่ได้ลอยอยู่ในอากาศ แต่ทำงานผูกสัมพันธ์กับฮาร์ดแวร์ตรรกะไฟฟ้าอยู่ตลอดวินาที
            </p>
          </div>
        }
      />
    </div>
  );
};
