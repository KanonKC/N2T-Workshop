import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Binary, 
  Cpu, 
  Layers, 
  Database, 
  Activity, 
  Code2, 
  Gamepad2, 
  Info,
  Network,
  ChevronDown,
  X,
  Calculator
} from 'lucide-react';

// Simulators
import { Layer1_Gates } from './components/layers/Layer1_Gates';
import { Layer2_ALU } from './components/layers/Layer2_ALU';
import { Layer3_Memory } from './components/layers/Layer3_Memory';
import { Layer4_CPU } from './components/layers/Layer4_CPU';
import { Layer5_Software } from './components/layers/Layer5_Software';
import { Layer6_Tetris } from './components/layers/Layer6_Tetris';
import { Layer0_Binary } from './components/layers/Layer0_Binary';

interface LayerItem {
  id: number;
  name: string;
  thaiName: string;
  badge: string;
  icon: any;
  color: string;
  component: React.FC;
  shortDesc: string;
}

export default function App() {
  const [activeLayer, setActiveLayer] = useState<number>(0);
  const [clockRate] = useState<number>(2);
  const [gateCount, setGateCount] = useState<number>(1240);
  const [masteredLayers, setMasteredLayers] = useState<number[]>([0]);
  const [stackOpen, setStackOpen] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);

  const stackRef = useRef<HTMLDivElement>(null);
  const tipsRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (stackRef.current && !stackRef.current.contains(e.target as Node)) {
        setStackOpen(false);
      }
      if (tipsRef.current && !tipsRef.current.contains(e.target as Node)) {
        setTipsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Dynamic gate count fluctuation representing system activity
  useEffect(() => {
    const interval = setInterval(() => {
      setGateCount(prev => prev + Math.floor(Math.random() * 9) - 4);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const layers: LayerItem[] = [
    {
      id: 0,
      name: "Binary Counting",
      thaiName: "สอนนับเลขฐานสอง",
      badge: "Concept Level",
      icon: Binary,
      color: "from-teal-500 to-cyan-500",
      component: Layer0_Binary,
      shortDesc: "เรียนรู้เรื่องเลขฐานสอง (Binary) พื้นฐานของคอมพิวเตอร์ผ่านการทดลองเปิดปิดสวิตช์หลอดไฟแสนสนุก!"
    },
    {
      id: 1,
      name: "Logic Gates",
      thaiName: "ประตูตรรกะพื้นฐาน",
      badge: "Gate Level",
      icon: Network,
      color: "from-cyan-500 to-blue-500",
      component: Layer1_Gates,
      shortDesc: "เรียนรู้จุดเริ่มต้นสุดคลาสสิกของคอมพิวเตอร์ที่สร้างทุกอย่างขึ้นมาจากประตู NAND เล็กๆ เพียงตัวเดียว!"
    },
    {
      id: 2,
      name: "ALU (Arithmetic)",
      thaiName: "เครื่องคิดเลขพลัง ALU",
      badge: "Arithmetic Level",
      icon: Calculator,
      color: "from-blue-500 to-indigo-500",
      component: Layer2_ALU,
      shortDesc: "สมองส่วนที่ทำหน้าที่คำนวณเลขบวกลบและตรวจตรรกะเบื้องหลัง โดยใช้สัญญาณควบคุมเพียงไม่กี่บิต"
    },
    {
      id: 3,
      name: "Memory & Clock",
      thaiName: "หน่วยความจำและสัญญาณนาฬิกา",
      badge: "Sequential Level",
      icon: Database,
      color: "from-indigo-500 to-purple-500",
      component: Layer3_Memory,
      shortDesc: "เปิดความลับของการ 'จำข้อมูล' และ 'จังหวะการเต้นของหัวใจ' (Clock Tick) ที่ประสานงานเครื่องคอมพิวเตอร์"
    },
    {
      id: 4,
      name: "CPU Architecture",
      thaiName: "สถาปัตยกรรม CPU",
      badge: "Processor Level",
      icon: Cpu,
      color: "from-purple-500 to-pink-500",
      component: Layer4_CPU,
      shortDesc: "ห้องเครื่องหลักที่เชื่อมต่อกระแสข้อมูล (Buses) ไปมาระหว่าง ALU และ Memory เพื่อรันคำสั่งทีละบรรทัด"
    },
    {
      id: 5,
      name: "Compiler / VM",
      thaiName: "ตัวแปลโค้ดภาษาคนสู่เลขฐานสอง",
      badge: "Software Level",
      icon: Code2,
      color: "from-pink-500 to-rose-500",
      component: Layer5_Software,
      shortDesc: "สะพานเชื่อมระหว่างภาษาโปรแกรมระดับสูง (ภาษาคน) ลงไปหาเลขรหัสฐานสอง 16-bit ที่เครื่องคอมพิวเตอร์อ่านออก"
    },
    {
      id: 6,
      name: "Application",
      thaiName: "สร้างเกมสุดคลาสสิก (Nandtris)",
      badge: "App Level",
      icon: Gamepad2,
      color: "from-rose-500 to-amber-500",
      component: Layer6_Tetris,
      shortDesc: "ผลลัพธ์ยอดสูงสุดแห่งเทคโนโลยี! เล่นเกมคอมพิวเตอร์แสนสนุกบนฮาร์ดแวร์จำลองที่เราเพิ่งทำมาตั้งแต่ Layer แรก"
    }
  ];

  const handleLayerClick = (id: number) => {
    setActiveLayer(id);
    if (!masteredLayers.includes(id)) {
      setMasteredLayers(prev => [...prev, id].sort((a, b) => a - b));
    }
    setStackOpen(false);
  };

  const ActiveComponent = layers.find(l => l.id === activeLayer)?.component || Layer1_Gates;
  const currentLayerObj = layers.find(l => l.id === activeLayer)!;

  return (
    <div className="min-h-screen text-slate-100 flex flex-col tech-grid select-none pb-8">
      {/* Dynamic Top Bar Accent */}
      <div className={`h-1 bg-gradient-to-r ${currentLayerObj.color} transition-all duration-500`} />

      {/* Main Header / Navbar */}
      <header className="px-6 py-3 glass-panel border-b border-cyber-border/40 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">

          {/* Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className={`p-2 rounded-xl bg-gradient-to-tr ${currentLayerObj.color} text-white shadow-neon-cyan/10 transition-all duration-500`}>
              <Layers className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent m-0 font-sans leading-none">
                NAND to Tetris Explorer
              </h1>
              <p className="text-[10px] text-slate-500 m-0 font-sans">เครื่องจำลองสถาปัตยกรรมคอมพิวเตอร์ทุกระดับชั้น</p>
            </div>
          </div>

          {/* Center: Navbar Dropdowns */}
          <nav className="flex items-center gap-2">

            {/* ── Computing Stack Dropdown ── */}
            <div ref={stackRef} className="relative">
              <button
                id="stack-toggle"
                onClick={() => { setStackOpen(p => !p); setTipsOpen(false); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold font-mono uppercase tracking-widest border transition-all duration-200 cursor-pointer ${
                  stackOpen
                    ? 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/25'
                    : 'border-cyber-border text-slate-300 hover:text-white hover:border-slate-400 bg-cyber-slate/80'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ผังการทำงานของระบบ</span>
                <span className="sm:hidden">Stack</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${stackOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {stackOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="absolute top-full mt-2 left-0 w-72 bg-[#0c0e1e]/95 backdrop-blur-xl rounded-2xl border border-cyber-border/80 shadow-2xl shadow-black/80 z-50 overflow-hidden"
                  >
                    {/* Header */}
                    <div className="px-4 py-3 border-b border-cyber-border/40 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-cyber-cyan uppercase font-mono tracking-widest flex items-center gap-1.5">
                        <Layers className="w-3 h-3" /> Computing Stack
                      </span>
                      <button onClick={() => setStackOpen(false)} className="text-slate-600 hover:text-slate-300 cursor-pointer transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Layer List */}
                    <div className="p-2 flex flex-col gap-1">
                      {layers.map((layer, index) => {
                        const isSelected = activeLayer === layer.id;
                        const isMastered = masteredLayers.includes(layer.id);
                        const LayerIcon = layer.icon;
                        return (
                          <div key={layer.id} className="relative">
                            {/* Connector line */}
                            {index < layers.length - 1 && (
                              <div className="absolute left-[22px] top-10 w-0.5 h-2 bg-slate-800 z-0" />
                            )}
                            <button
                              onClick={() => handleLayerClick(layer.id)}
                              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-left border cursor-pointer relative ${
                                isSelected
                                  ? `bg-cyber-slate/80 border-cyber-cyan/60 text-white`
                                  : `border-transparent text-slate-300 hover:text-white hover:bg-cyber-slate/40`
                              }`}
                            >
                              {isSelected && (
                                <motion.div
                                  layoutId="dropdownActiveBg"
                                  className={`absolute inset-0 rounded-xl bg-gradient-to-r ${layer.color} opacity-[0.12] -z-10`}
                                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                                />
                              )}
                              <div className={`p-1.5 rounded-lg text-white shrink-0 transition-all ${
                                isSelected
                                  ? `bg-gradient-to-tr ${layer.color} shadow-lg shadow-cyan-500/15`
                                  : isMastered
                                    ? 'bg-slate-800/90 text-emerald-400 border border-emerald-500/35'
                                    : 'bg-slate-900 text-slate-600'
                              }`}>
                                <LayerIcon className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Layer {layer.id}</span>
                                  {isMastered && (
                                    <span className="text-[8px] font-bold text-emerald-400 bg-emerald-500/20 border border-emerald-500/35 px-1 py-0.5 rounded uppercase">Active</span>
                                  )}
                                </div>
                                <p className="text-xs font-bold truncate">{layer.name}</p>
                                <p className="text-[10px] text-slate-450 truncate font-sans">{layer.thaiName}</p>
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ── Tips Dropdown ── */}
            <div ref={tipsRef} className="relative">
              <button
                id="tips-toggle"
                onClick={() => { setTipsOpen(p => !p); setStackOpen(false); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold font-mono uppercase tracking-widest border transition-all duration-200 cursor-pointer ${
                  tipsOpen
                    ? 'border-cyber-cyan text-cyber-cyan bg-cyber-cyan/25'
                    : 'border-cyber-border text-slate-300 hover:text-white hover:border-slate-400 bg-cyber-slate/80'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">คำแนะนำสำหรับผู้เรียน</span>
                <span className="sm:hidden">Tips</span>
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${tipsOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {tipsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="absolute top-full mt-2 right-0 w-80 bg-[#0c0e1e]/95 backdrop-blur-xl rounded-2xl border border-cyber-border/80 shadow-2xl shadow-black/80 z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-cyber-border/40 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-cyber-cyan uppercase font-mono tracking-widest flex items-center gap-1.5">
                        <Info className="w-3 h-3" /> คำแนะนำสำหรับผู้เรียน
                      </span>
                      <button onClick={() => setTipsOpen(false)} className="text-slate-600 hover:text-slate-300 cursor-pointer transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="px-4 py-4 text-xs leading-relaxed text-slate-300 font-sans">
                      <p>
                        คอมพิวเตอร์ที่ยอดเยี่ยมไม่ได้ซับซ้อนเกินกว่าจินตนาการของคุณ! กดเลือก Layer
                        ด้านบนเพื่อทดลองจำลองชิ้นส่วนคอมพิวเตอร์ทีละสเต็ป จากเล็กที่สุดในสายสัญญาณไฟฟ้า
                        ไปสู่เกมประมวลผลจริงๆ บนหน้าจอ
                      </p>
                      <div className="mt-3 flex flex-col gap-2">
                        <div className="flex items-start gap-2">
                          <span className="text-cyber-cyan font-bold shrink-0">01</span>
                          <span>เริ่มต้นจาก <span className="text-white font-semibold">Layer 1 (Logic Gates)</span> ก่อนเสมอ</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-cyber-purple font-bold shrink-0">02</span>
                          <span>กดปุ่ม ทดลองทำเองในแต่ละ Layer เพื่อเรียนรู้เชิงลึก</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-emerald-400 font-bold shrink-0">03</span>
                          <span>เมื่อเข้าใจแล้วให้ไปต่อ Layer ถัดไปตามลำดับ</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right: Metrics */}
          <div className="flex items-center gap-4 overflow-x-auto py-1">
            <div className="flex items-center gap-2 shrink-0">
              <Activity className="w-3.5 h-3.5 text-cyber-cyan animate-pulse" />
              <div className="flex flex-col">
                <span className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">Clock</span>
                <span className="text-[11px] font-bold text-white font-mono">{clockRate} Hz</span>
              </div>
            </div>
            <div className="w-px h-5 bg-slate-800 shrink-0" />
            <div className="flex items-center gap-2 shrink-0">
              <Cpu className="w-3.5 h-3.5 text-cyber-purple" />
              <div className="flex flex-col">
                <span className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">Gates</span>
                <span className="text-[11px] font-bold text-white font-mono">{gateCount.toLocaleString()}</span>
              </div>
            </div>
            <div className="w-px h-5 bg-slate-800 shrink-0" />
            <div className="flex items-center gap-2 shrink-0">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping" />
              <div className="flex flex-col">
                <span className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">Progress</span>
                <span className="text-[11px] font-bold text-white font-mono">{masteredLayers.length} / {layers.length}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Full-width Content Area */}
      <div className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-4 mt-6">

        {/* Layer Intro Header */}
        <div className="glass-panel p-5 rounded-2xl border border-cyber-border flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-gradient-to-r ${currentLayerObj.color} text-white uppercase`}>
                {currentLayerObj.badge}
              </span>
              <span className="text-slate-500 text-xs font-mono">Layer {currentLayerObj.id} of {layers.length - 1}</span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-white mt-1.5 font-sans">
              {currentLayerObj.name} <span className="text-slate-400 font-medium">({currentLayerObj.thaiName})</span>
            </h2>
            <p className="text-sm text-slate-300 mt-2 font-sans">
              {currentLayerObj.shortDesc}
            </p>
          </div>

          {/* Layer Quick Nav (pill row) */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {layers.map(layer => {
              const LayerIcon = layer.icon;
              const isActive = activeLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  onClick={() => handleLayerClick(layer.id)}
                  title={`Layer ${layer.id}: ${layer.name}`}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold font-mono uppercase border transition-all duration-200 cursor-pointer ${
                    isActive
                      ? `bg-gradient-to-r ${layer.color} border-transparent text-white shadow-lg`
                      : 'border-cyber-border text-slate-500 hover:text-slate-200 hover:border-slate-600 bg-transparent'
                  }`}
                >
                  <LayerIcon className="w-3 h-3" />
                  <span>{layer.id}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Simulator View */}
        <div className="flex-1 flex flex-col min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLayer}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col"
            >
              <ActiveComponent />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-[11px] text-slate-600 mt-12 font-mono">
        NAND to Tetris Educational Interactive visualization — Crafted with Passion for STEM Learners
      </footer>
    </div>
  );
}
