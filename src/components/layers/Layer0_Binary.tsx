import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Binary, 
  Lightbulb, 
  Trophy, 
  ArrowRight, 
  RotateCcw, 
  Type, 
  CheckCircle
} from 'lucide-react';
import { InfoCard } from '../InfoCard';

export const Layer0_Binary: React.FC = () => {
  // --- 8-Bit Interactive Bulb Board States ---
  // Bits ordered from MSB (128) to LSB (1)
  const [bits, setBits] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0]);
  const placeValues = [128, 64, 32, 16, 8, 4, 2, 1];

  // Calculate current decimal sum
  const currentDecimal = bits.reduce((sum, bit, index) => sum + bit * placeValues[index], 0);

  // Toggle a single bit
  const handleToggleBit = (index: number) => {
    const nextBits = [...bits];
    nextBits[index] = nextBits[index] === 1 ? 0 : 1;
    setBits(nextBits);
    
    // Clear ASCII text preset selection if user manually toggles
    setCustomText('');
  };

  // --- Interactive Quiz Game States ---
  const [gameTarget, setGameTarget] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [hasWonRound, setHasWonRound] = useState<boolean>(false);
  const [streak, setStreak] = useState<number>(0);
  
  // Generate a random target number (1 to 255)
  const generateNewTarget = () => {
    let nextTarget = Math.floor(Math.random() * 254) + 1;
    // Avoid generating the same target as current decimal if possible
    if (nextTarget === currentDecimal) {
      nextTarget = (nextTarget + 17) % 255 + 1;
    }
    setGameTarget(nextTarget);
    setHasWonRound(false);
  };

  // Initialize first game round
  useEffect(() => {
    generateNewTarget();
  }, []);

  // Check if current decimal matches target
  useEffect(() => {
    if (currentDecimal === gameTarget && gameTarget > 0 && !hasWonRound) {
      setHasWonRound(true);
      setScore(prev => prev + 100);
      setStreak(prev => prev + 1);
    }
  }, [currentDecimal, gameTarget]);

  const handleNextRound = () => {
    generateNewTarget();
    setBits([0, 0, 0, 0, 0, 0, 0, 0]);
  };

  const handleResetGame = () => {
    setScore(0);
    setStreak(0);
    setBits([0, 0, 0, 0, 0, 0, 0, 0]);
    generateNewTarget();
  };

  // --- Binary to ASCII Text Encoder States ---
  const [customText, setCustomText] = useState<string>('');
  const [charPreset, setCharPreset] = useState<string>('A');

  // Trigger conversion from character to binary
  const handleCharConversion = (char: string) => {
    if (!char) {
      setBits([0, 0, 0, 0, 0, 0, 0, 0]);
      return;
    }
    const asciiCode = char.charCodeAt(0);
    // Convert asciiCode (0-255) to 8 bits
    const nextBits = Array(8).fill(0);
    for (let i = 0; i < 8; i++) {
      nextBits[i] = (asciiCode & placeValues[i]) ? 1 : 0;
    }
    setBits(nextBits);
  };

  // Detect change in type input
  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length > 0) {
      const lastChar = val.charAt(val.length - 1);
      setCustomText(lastChar);
      handleCharConversion(lastChar);
    } else {
      setCustomText('');
      setBits([0, 0, 0, 0, 0, 0, 0, 0]);
    }
  };

  // Preset letter buttons helper
  const handleSelectPreset = (letter: string) => {
    setCharPreset(letter);
    setCustomText(letter);
    handleCharConversion(letter);
  };

  // Decode binary code back to ASCII character helper
  const getDecodedChar = () => {
    if (currentDecimal >= 32 && currentDecimal <= 126) {
      return String.fromCharCode(currentDecimal);
    }
    if (currentDecimal === 0) return 'NULL (ว่าง)';
    if (currentDecimal < 32) return 'Control Code (รหัสควบคุม)';
    return 'Extended ASCII (ส่วนขยาย)';
  };

  return (
    <div className="flex flex-col gap-6">

      {/* ===================== INTRO HEADER ===================== */}
      <div className="glass-panel p-5 rounded-2xl border border-cyber-border flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="flex flex-col gap-1.5 max-w-2xl">
          <span className="text-[10px] font-mono text-cyber-cyan uppercase tracking-widest flex items-center gap-1.5">
            <Binary className="w-3.5 h-3.5 text-cyber-cyan animate-pulse" />
            <span>Hardware Layer 0 — Fundamental Concept</span>
          </span>
          <h3 className="text-sm font-bold font-mono text-white tracking-wide">จุดกำเนิดคอมพิวเตอร์: โลกดิจิทัลและเลขฐานสอง (The Binary Realm)</h3>
          <p className="text-xs text-slate-355 font-sans leading-relaxed mt-1">
            ในขณะที่มนุษย์เรานับเลขฐาน 10 (0-9) เพราะมีนิ้วมือ 10 นิ้ว แต่ **คอมพิวเตอร์ไม่มีนิ้วมือ** มันทำขึ้นมาจากสวิตช์ไฟฟ้า (Transistors) นับล้านตัว จึงรับรู้ได้แค่ 2 สถานะเท่านั้น คือ **"เปิด" (1 - มีไฟ) หรือ "ปิด" (0 - ไม่มีไฟ)** 
            การสลับกระแสไฟง่าย ๆ สองแบบนี้แหละ คือหัวใจของโปรแกรม เกม และระบบอัจฉริยะทุกอย่างบนโลกนี้!
          </p>
        </div>
        
        {/* Decorative dynamic badge */}
        <div className="bg-gradient-to-tr from-teal-500/10 to-cyan-500/10 border border-cyber-cyan/30 rounded-2xl p-4 flex flex-col items-center justify-center shrink-0 w-full md:w-36 text-center select-none shadow-neon-cyan/5">
          <span className="text-[9px] text-slate-500 font-mono uppercase block">ระบบฐาน 2</span>
          <span className="text-3xl font-black font-mono text-cyber-cyan tracking-tighter">0 & 1</span>
          <span className="text-[8px] text-slate-400 font-sans mt-0.5">ON & OFF SWITCH</span>
        </div>
      </div>

      {/* ===================== PLAYGROUND BOARD (THE 8 BULBS) ===================== */}
      <div className="glass-panel p-6 rounded-2xl border border-cyber-border/60 flex flex-col gap-6 relative">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <div>
            <h4 className="text-xs font-mono uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              <span>แผงทดลองนับเลข 8 บิต (Interactive 8-Bit Lightbulb Grid)</span>
            </h4>
            <p className="text-[10px] text-slate-500 font-sans mt-0.5">
              ลองคลิกที่ **สวิตช์** หรือ **หลอดไฟ** เพื่อสังเกตการณ์คำนวณบวกค่าตามตำแหน่งน้ำหนักบิต (Bit Weights) เสมอ!
            </p>
          </div>
          <button
            onClick={() => setBits([0, 0, 0, 0, 0, 0, 0, 0])}
            className="text-[10px] font-semibold cursor-pointer px-2.5 py-1 rounded-lg border border-slate-800 text-slate-450 hover:text-slate-200 hover:bg-slate-900 transition-all flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> รีเซ็ตบอร์ด
          </button>
        </div>

        {/* Bulbs Grid */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 relative z-10">
          {bits.map((bit, idx) => {
            const placeValue = placeValues[idx];
            const isOn = bit === 1;

            return (
              <div 
                key={idx}
                className="flex flex-col items-center gap-2 bg-[#060810]/40 p-3.5 rounded-2xl border border-slate-900 hover:border-slate-800 transition-all select-none"
              >
                {/* Place value index tag */}
                <span className="text-[9px] font-mono text-slate-500">2<sup>{7 - idx}</sup></span>

                {/* Visual Bulb */}
                <motion.div
                  onClick={() => handleToggleBit(idx)}
                  className={`w-11 h-11 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all duration-300 relative ${
                    isOn
                      ? 'bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan shadow-neon-cyan/20 scale-105'
                      : 'bg-transparent border-slate-800 text-slate-700 hover:border-slate-700'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {/* Neon Glow inner */}
                  {isOn && (
                    <motion.div 
                      layoutId={`glow-${idx}`}
                      className="absolute inset-1 rounded-full bg-cyber-cyan/20 blur-sm"
                      transition={{ duration: 0.2 }}
                    />
                  )}
                  <Lightbulb className={`w-6 h-6 transition-all duration-300 ${isOn ? 'fill-cyber-cyan filter drop-shadow-[0_0_4px_currentColor]' : ''}`} />
                </motion.div>

                {/* Switch values */}
                <div className="text-center font-mono mt-1">
                  {/* Big Bit representation */}
                  <span className={`text-xl font-black block transition-colors duration-300 ${isOn ? 'text-cyber-cyan' : 'text-slate-650'}`}>
                    {bit}
                  </span>
                  
                  {/* Decimal Value weight */}
                  <span className={`text-[10px] font-bold block transition-colors duration-300 ${isOn ? 'text-white' : 'text-slate-500'}`}>
                    {placeValue}
                  </span>
                </div>

                {/* Tiny Toggle Button */}
                <button
                  onClick={() => handleToggleBit(idx)}
                  className={`w-full py-1 text-[8px] font-bold tracking-wider rounded-md border transition-all cursor-pointer ${
                    isOn
                      ? 'bg-cyber-cyan/10 border-cyber-cyan/40 text-cyber-cyan'
                      : 'bg-transparent border-slate-900 text-slate-600 hover:border-slate-800'
                  }`}
                >
                  {isOn ? 'ON' : 'OFF'}
                </button>
              </div>
            );
          })}
        </div>

        {/* Calculation Visual Sum Section */}
        <div className="bg-cyber-bg/50 p-4 rounded-xl border border-cyber-border/40 font-mono text-center flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-400">
            <span className="text-[10px] text-slate-500 block uppercase font-mono mr-1.5">สมการคำนวณฐาน 10:</span>
            {placeValues.map((val, idx) => {
              const bit = bits[idx];
              const isOn = bit === 1;
              return (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className="opacity-40">+</span>}
                  <span className={`px-1.5 py-0.5 rounded transition-all ${
                    isOn ? 'bg-cyber-cyan/10 text-cyber-cyan font-bold border border-cyber-cyan/20' : 'opacity-30'
                  }`}>
                    ({val} × {bit})
                  </span>
                </React.Fragment>
              );
            })}
          </div>

          <div className="flex items-center gap-4 shrink-0 justify-end w-full md:w-auto border-t md:border-t-0 border-slate-900 pt-3 md:pt-0">
            <div className="text-right">
              <span className="text-[8px] text-slate-500 block uppercase">ผลรวมระบบฐาน 10</span>
              <span className="text-2xl font-black text-white font-mono">{currentDecimal}</span>
            </div>
            <div className="w-px h-8 bg-slate-800" />
            <div className="text-left">
              <span className="text-[8px] text-slate-500 block uppercase">แปลงรหัสไบนารี (8-Bit Bin)</span>
              <span className="text-xl font-bold text-cyber-cyan font-mono tracking-widest">{bits.join('')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ===================== TWO CORES GRID: INTERACTIVE GAME VS ASCII ENCODER ===================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

        {/* Visual 1: Binary Quiz Game */}
        <div className="lg:col-span-6 glass-panel p-5 rounded-2xl border border-cyber-border/60 flex flex-col justify-between relative overflow-hidden">
          
          {/* Background glowing circle decorator */}
          <div className="absolute -top-16 -right-16 w-36 h-36 rounded-full bg-cyber-pink/5 blur-3xl" />

          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-cyber-pink" />
                <span>เกมฝึกจำลองนับเลข (Binary Target Quest)</span>
              </h3>
              <span className="text-[9px] bg-cyber-pink/15 text-cyber-pink font-bold font-mono px-2 py-1 rounded-lg">
                8-Bit Trainer
              </span>
            </div>

            {/* Main Game Interface */}
            <div className="flex flex-col gap-4 bg-cyber-bg/40 p-4 rounded-xl border border-cyber-border/30">
              
              {/* Target display and Status */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-slate-500 text-[10px] font-sans block">จงเปิดสวิตช์หลอดไฟให้ได้ผลลัพธ์:</span>
                  <span className="text-3xl font-black text-white font-mono tracking-wide">Target: <span className="text-cyber-pink font-mono animate-pulse">{gameTarget}</span></span>
                </div>
                
                {/* Streak Badge */}
                <div className="text-right">
                  <span className="text-slate-500 text-[9px] block">สถิติต่อเนื่อง</span>
                  <span className="text-sm font-bold text-cyber-cyan font-mono">🔥 {streak} รอบ</span>
                </div>
              </div>

              {/* Progress bar and comparison */}
              <div className="space-y-1 mt-1">
                <div className="flex justify-between text-[10px] font-mono">
                  <span className="text-slate-400">ค่าปัจจุบันของคุณ: {currentDecimal}</span>
                  <span className="text-slate-400">เป้าหมาย: {gameTarget}</span>
                </div>
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800 relative">
                  {/* Current progress bar */}
                  <div 
                    className="h-full bg-cyber-cyan transition-all duration-350"
                    style={{ width: `${Math.min((currentDecimal / gameTarget) * 100, 100)}%` }}
                  />
                  {/* Target line indicator */}
                  {currentDecimal !== gameTarget && (
                    <div 
                      className="absolute top-0 bottom-0 w-0.5 bg-cyber-pink"
                      style={{ left: '100%' }}
                    />
                  )}
                </div>
              </div>

              {/* Status and win animation triggers */}
              <div className="min-h-[48px] flex items-center justify-center text-center mt-1">
                <AnimatePresence mode="wait">
                  {hasWonRound ? (
                    <motion.div
                      key="win"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="flex flex-col items-center gap-1"
                    >
                      <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" /> ถูกต้องยอดเยี่ยม! ({gameTarget.toString(2).padStart(8, '0')} = {gameTarget})
                      </span>
                      <span className="text-[10px] text-slate-400">คุณบวกเลขฐานสองสำเร็จ ได้รับคะแนนสะสม</span>
                    </motion.div>
                  ) : (
                    <motion.div key="playing" className="text-[11px] text-slate-400 font-sans">
                      {currentDecimal < gameTarget ? (
                        <span>💡 ยังขาดอีก <strong className="text-white font-mono">{gameTarget - currentDecimal}</strong> ลองเปิดบิตที่เหลือดูนะ!</span>
                      ) : currentDecimal > gameTarget ? (
                        <span className="text-cyber-pink">⚠️ คำเตือน: ผลรวมเกินเป้าหมายไปแล้ว <strong className="font-mono">+{currentDecimal - gameTarget}</strong> ลองปิดสวิตช์บางตัวออก!</span>
                      ) : (
                        <span>🎯 วงจรกำลังตรวจสอบบิตกระแสไฟฟ้า...</span>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>

            {/* Score and Next buttons */}
            <div className="flex items-center justify-between gap-4 mt-4">
              <div className="font-mono text-xs">
                <span className="text-slate-500 text-[9px] block">คะแนนทั้งหมด</span>
                <span className="text-lg font-black text-white">{score} <span className="text-[10px] text-slate-500 font-normal">pts</span></span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleResetGame}
                  className="px-3 py-2 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl text-[10px] cursor-pointer transition-all active:scale-95"
                >
                  ล้างคะแนนใหม่
                </button>
                <button
                  onClick={handleNextRound}
                  disabled={!hasWonRound}
                  className={`flex items-center gap-1 px-4 py-2 rounded-xl text-[10px] font-bold transition-all ${
                    hasWonRound
                      ? 'bg-cyber-pink text-white hover:scale-[1.03] cursor-pointer shadow-neon-pink/15'
                      : 'bg-slate-900 border border-slate-800/80 text-slate-650 cursor-not-allowed'
                  }`}
                >
                  <span>ด่านต่อไป (NEXT LEVEL)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>

          <div className="text-[10px] text-slate-400 mt-4 leading-relaxed font-sans bg-cyber-bg/20 p-3 rounded-lg border border-slate-900">
            📌 **เคล็ดลับทริกคิดเลขไว:** ลองมองจากบิตซ้ายสุด (128) ขยับลงมา หากตัวเลขเป้าหมายมีค่าใหญ่กว่าตำแหน่งบิตนั้น ๆ ให้เปิดสวิตช์เป็น 1 แล้วหักลบเศษเป้าหมายที่เหลือลงไปเรื่อย ๆ!
          </div>

        </div>

        {/* Visual 2: ASCII Binary to Text Board */}
        <div className="lg:col-span-6 glass-panel p-5 rounded-2xl border border-cyber-border/60 flex flex-col justify-between transition-all duration-500">
          
          <div>
            <h3 className="text-xs font-mono uppercase text-slate-500 tracking-wider mb-4 flex items-center gap-1.5">
              <Type className="w-4 h-4 text-cyber-purple shrink-0" />
              <span>จากตัวเลขสู่ตัวหนังสือ (Binary ASCII Text Translator)</span>
            </h3>

            <div className="flex flex-col gap-4 bg-cyber-bg/40 p-4 rounded-xl border border-cyber-border/30">
              
              {/* Type interactive input */}
              <div className="flex justify-between items-center text-xs flex-wrap gap-2">
                <div>
                  <span className="text-slate-400 font-sans block">พิมพ์ตัวอักษรเพื่อแกะสัญญาณบิต:</span>
                  <span className="text-[9px] text-slate-500 block font-mono uppercase mt-0.5">*รองรับอักขระภาษาอังกฤษทีละตัว*</span>
                </div>
                <input
                  type="text"
                  maxLength={1}
                  value={customText}
                  onChange={handleTextChange}
                  placeholder="พิมพ์ A-Z ที่นี่"
                  className="bg-slate-950 border border-slate-800 text-white rounded-lg px-2.5 py-1.5 text-xs font-bold font-mono focus:outline-none focus:border-cyber-cyan w-28 text-center shrink-0 shadow-inner"
                />
              </div>

              {/* presets letter keys row */}
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-[9px] text-slate-500 font-mono mr-1">อักษรฮิต:</span>
                {['A', 'H', 'c', 'k', 'N', '2', 'T'].map(letter => (
                  <button
                    key={letter}
                    onClick={() => handleSelectPreset(letter)}
                    className={`px-2 py-1 rounded text-[10px] font-bold font-mono cursor-pointer transition-all ${
                      charPreset === letter && customText === letter
                        ? 'bg-cyber-purple text-white shadow-neon-purple/10'
                        : 'text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-800'
                    }`}
                  >
                    '{letter}'
                  </button>
                ))}
              </div>

              {/* Output Preview Card */}
              <div className="w-full flex items-center justify-between border border-dashed border-slate-800 rounded-xl p-3.5 bg-[#070a13]/55 relative">
                
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-550 font-mono">ฐานสิบ (ASCII CODE)</span>
                  <span className="text-xl font-bold font-mono text-cyber-cyan">{currentDecimal}</span>
                </div>
                
                <ArrowRight className="w-4 h-4 text-slate-700 shrink-0" />

                <div className="flex flex-col items-center bg-cyber-bg border border-cyber-border rounded px-2.5 py-1.5 text-center text-xs min-w-[90px]">
                  <span className="text-[8px] text-slate-500 font-mono block">ถอดรหัสบิต (Bin)</span>
                  <span className="text-[11px] text-cyber-purple font-mono font-bold mt-1">
                    {bits.join('')}
                  </span>
                </div>

                <ArrowRight className="w-4 h-4 text-slate-700 shrink-0" />

                <div className="flex flex-col items-center justify-center p-2 rounded bg-cyber-purple/10 border border-cyber-purple/20 min-w-[70px]">
                  <span className="text-[8px] text-slate-550 font-mono">อักษรถอดรหัส</span>
                  <span className="text-xl font-black text-white font-mono animate-pulse">{getDecodedChar()}</span>
                </div>

              </div>

            </div>

            <div className="text-[10px] text-slate-400 mt-4 leading-relaxed font-sans bg-[#0c0d16]/30 p-3 rounded-lg border border-slate-900/60">
              💡 **ความรู้คู่วงจร:** รหัส ASCII (American Standard Code for Information Interchange) ใช้เลขฐานสอง 8 หลัก (1 ไบต์) ในการจำลองอักษรภาษาอังกฤษ เช่น **'A'** มีรหัสเลขฐานสิบคือ **65** ซึ่งเขียนเป็นเลขฐานสองได้เท่ากับ **`01000001`** นั่นเอง!
            </div>

          </div>
        </div>

      </div>

      {/* ===================== THAI EXPLANATORY INFO CARD ===================== */}
      <InfoCard
        title="Hardware Layer 0 (Introduction & Binary Counting)"
        thaiTitle="สอนนับเลขฐานสอง: ภาษาช่างไฟฟ้ากระดิ่งไฟ"
        metaphor={
          <div className="space-y-2 font-sans">
            <p>
              ลองจินตนาการว่า คอมพิวเตอร์เปรียบเสมือน **"แถวหลอดไฟ 8 ดวง"** และมี **"ช่างไฟตัวจิ๋ว"** คอยเดินสำรวจกระแสไฟฟ้าในท่อ
            </p>
            <p>
              ถ้าหลอดไฟเปิดสว่างอยู่ เรียกว่า **1 (ON)** ถ้าปิดมืดมิด เรียกว่า **0 (OFF)**
            </p>
            <p>
              แต่ความมหัศจรรย์อยู่ตรงที่หลอดไฟแต่ละดวงมีความศักดิ์สิทธิ์ไม่เท่ากัน! หลอดไฟขวาสุดมีความแข็งแกร่งเท่ากับ **1** และดวงถัดไปทางซ้ายจะแข็งแกร่งเป็น **สองเท่าของตัวก่อนหน้าเสมอ** (1, 2, 4, 8, 16, 32, 64, 128)
            </p>
            <p>
              ถ้าเราอยากตะโกนเลข **5** ในโลกไฟฟ้า เราก็แค่เดินไปสับสวิตช์เปิดหลอดไฟดวงเลข **4** และหลอดไฟดวงเลข **1** พร้อมกัน (4 + 1 = 5) ส่วนที่เหลือปล่อยให้ดับสนิท เราก็จะได้รหัสไฟฟ้าลับ **`00000101`** สื่อสารกับคอมพิวเตอร์ได้สำเร็จ!
            </p>
          </div>
        }
        deepDive={
          <div className="space-y-2 font-sans">
            <p>
              หน่วยย่อยสุดของคอมพิวเตอร์ที่เก็บค่า 0 หรือ 1 เรียกว่า **บิต (Bit - Binary Digit)** 
            </p>
            <p>
              เมื่อเรารวมบิตทั้งหมด 8 หลักเข้าด้วยกัน เราจะได้หน่วยจัดเก็บความจุที่เป็นสากลเรียกว่า **ไบต์ (Byte)** ซึ่งสามารถผสมกันเพื่อแทนค่าเลขฐานสิบได้ตั้งแต่ **0 ถึง 255** (รวมทั้งหมด 256 รูปแบบของสถานะสวิตช์)
            </p>
            <p>
              จากเลขจำนวนเต็มธรรมดาเหล่านี้ นักวิทยาศาสตร์นำไปแปลงร่างต่อเป็น **สีภาพพิกเซลกราฟิกจอคอมพิวเตอร์** (เช่น ขาวเป็น 0, ดำเป็น 1), **อักษรภาษาตัวเขียน** (ASCII / Unicode), และ **รหัสคำสั่งการรันงานโปรแกรม** เพื่อให้คอมพิวเตอร์ประมวลผลระบบซอฟต์แวร์ได้อย่างไร้ขีดจำกัด
            </p>
            <p className="text-xs text-slate-400 mt-2">
              * เกร็ดความรู้เพิ่ม: ข้อมูลขนาด 1 กิโลไบต์ (Kilobyte - KB) ไม่ได้มีค่าเท่ากับ 1000 ไบต์พอดิบพอดี แต่มีค่าเท่ากับ **1,024 ไบต์** เนื่องจากระบบฐาน 2 จะขยายกำลังยกตัวเลข (2<sup>10</sup> = 1024) ซึ่งใกล้เคียงกับฐานสิบที่สุดนั่นเอง!
            </p>
          </div>
        }
      />
    </div>
  );
};
