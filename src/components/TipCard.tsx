import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, X } from 'lucide-react';
import { parseMarkdown } from '../utils/markdown';

interface TipCardProps {
  children: React.ReactNode;
  className?: string;
  defaultCollapsed?: boolean;
}

export const TipCard: React.FC<TipCardProps> = ({
  children,
  className = "absolute bottom-2 left-2 z-10 max-w-[320px]",
  defaultCollapsed = false,
}) => {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(defaultCollapsed);

  return (
    <div className={className}>
      <AnimatePresence mode="wait">
        {isCollapsed ? (
          // Collapsed Trigger Button
          <motion.button
            key="collapsed"
            onClick={() => setIsCollapsed(false)}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center justify-center w-8 h-8 rounded-full bg-[#090d16]/95 border border-cyber-cyan/50 text-cyber-cyan shadow-lg shadow-neon-cyan/20 cursor-pointer select-none relative group"
            title="คลิกเพื่อเปิดคำแนะนำ (Show Tip)"
          >
            <Lightbulb className="w-4.5 h-4.5 animate-pulse text-cyber-cyan filter drop-shadow-[0_0_2px_currentColor]" />
            <span className="absolute left-9 bg-[#090d16]/95 border border-slate-800 text-[8px] text-slate-400 font-sans px-2 py-0.5 rounded shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-30">
              💡 เคล็ดลับเพิ่มเติม
            </span>
          </motion.button>
        ) : (
          // Expanded Tip Box
          <motion.div
            key="expanded"
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="bg-[#090d16]/95 border border-slate-800 rounded-xl p-3 pr-8 text-[9px] sm:text-[10px] text-slate-400 font-sans shadow-2xl relative select-text z-20"
          >
            {/* Close Button */}
            <button
              onClick={() => setIsCollapsed(true)}
              className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-slate-500 hover:text-white hover:bg-slate-800/80 transition-colors duration-200 cursor-pointer"
              title="ซ่อน (Collapse)"
            >
              <X className="w-3 h-3" />
            </button>

            {/* Tip Content */}
            <div className="flex gap-2 items-start leading-relaxed pr-1">
              <span className="text-sm shrink-0">💡</span>
              <div className="flex-grow select-text">{parseMarkdown(children)}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
