import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Cpu, Sparkles } from 'lucide-react';
import { parseMarkdown } from '../utils/markdown';

interface InfoCardProps {
  title: string;
  thaiTitle: string;
  metaphor: React.ReactNode;
  deepDive: React.ReactNode;
}

export const InfoCard: React.FC<InfoCardProps> = ({
  title,
  thaiTitle,
  metaphor,
  deepDive,
}) => {
  const [activeTab, setActiveTab] = useState<'metaphor' | 'deep'>('metaphor');

  return (
    <div className="glass-panel rounded-2xl border border-cyber-border overflow-hidden shadow-neon-cyan/5 w-full">
      {/* Card Header */}
      <div className="px-6 py-4 bg-cyber-slate/30 border-b border-cyber-border flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-cyber-cyan tracking-widest uppercase font-mono">{title}</span>
          <h2 className="text-xl md:text-2xl font-bold text-white mt-0.5">{thaiTitle}</h2>
        </div>
        
        {/* Modern Tab Switches */}
        <div className="flex bg-cyber-bg/80 p-1 rounded-lg border border-cyber-border/40 self-start md:self-auto">
          <button
            onClick={() => setActiveTab('metaphor')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-300 relative cursor-pointer ${
              activeTab === 'metaphor' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {activeTab === 'metaphor' && (
              <motion.div
                layoutId="activeTabGlow"
                className="absolute inset-0 bg-cyber-cyan/15 border border-cyber-cyan/30 rounded-md"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <Sparkles className="w-4 h-4 text-cyber-cyan" />
            <span>สรุปแบบง่าย</span>
          </button>
          
          <button
            onClick={() => setActiveTab('deep')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-300 relative cursor-pointer ${
              activeTab === 'deep' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {activeTab === 'deep' && (
              <motion.div
                layoutId="activeTabGlow"
                className="absolute inset-0 bg-cyber-purple/15 border border-cyber-purple/30 rounded-md"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            <Cpu className="w-4 h-4 text-cyber-purple" />
            <span>เจาะลึกระบบ</span>
          </button>
        </div>
      </div>

      {/* Card Content Area with Animated Switch */}
      <div className="p-6 min-h-[160px] text-slate-300 leading-relaxed text-sm md:text-base">
        <AnimatePresence mode="wait">
          {activeTab === 'metaphor' ? (
            <motion.div
              key="metaphor"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex items-start gap-3 bg-cyber-cyan/5 border border-cyber-cyan/10 p-4 rounded-xl">
                <BookOpen className="w-5 h-5 text-cyber-cyan shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-cyber-cyan mb-1 flex items-center gap-1.5">
                    💡 เปรียบเทียบให้เห็นภาพง่ายๆ
                  </h4>
                  <div className="text-slate-300">{parseMarkdown(metaphor)}</div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="deep"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex items-start gap-3 bg-cyber-purple/5 border border-cyber-purple/10 p-4 rounded-xl">
                <Cpu className="w-5 h-5 text-cyber-purple shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-cyber-purple mb-1 flex items-center gap-1.5">
                    ⚙️ ข้อมูลทางวิศวกรรมคอมพิวเตอร์ (Computer Engineering)
                  </h4>
                  <div className="text-slate-300">{parseMarkdown(deepDive)}</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
