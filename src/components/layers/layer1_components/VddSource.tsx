import React from 'react';

interface VddSourceProps {
  x: number;
  y: number;
  onClick?: () => void;
}

export const VddSource: React.FC<VddSourceProps> = ({ x, y, onClick }) => {
  return (
    <g transform={`translate(${x}, ${y})`} className="cursor-pointer select-none group" onClick={onClick}>
      <circle cx="0" cy="0" r="10" fill="#0f172a" stroke="#ef4444" strokeWidth="2" style={{ filter: 'url(#neon-glow-phys)' }} />
      <path d="M -5 2 L 0 -3 L 5 2" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
      <line x1="0" y1="-3" x2="0" y2="5" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
      <text x="15" y="3.5" fill="#ef4444" fontSize="8" fontWeight="black" fontFamily="monospace" className="group-hover:text-white transition-colors">VDD (+5V)</text>
    </g>
  );
};
