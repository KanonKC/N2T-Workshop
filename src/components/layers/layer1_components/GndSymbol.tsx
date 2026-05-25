import React from 'react';

interface GndSymbolProps {
  x: number;
  y: number;
  onClick?: () => void;
}

export const GndSymbol: React.FC<GndSymbolProps> = ({ x, y, onClick }) => {
  return (
    <g transform={`translate(${x}, ${y})`} className="cursor-pointer select-none group" onClick={onClick}>
      <circle cx="0" cy="0" r="10" fill="#0f172a" stroke="#3b82f6" strokeWidth="2" style={{ filter: 'url(#neon-glow-phys)' }} />
      <line x1="-6" y1="-2" x2="6" y2="-2" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
      <line x1="-4" y1="1" x2="4" y2="1" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
      <line x1="-1.5" y1="4" x2="1.5" y2="4" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
      <line x1="0" y1="-6" x2="0" y2="-2" stroke="#3b82f6" strokeWidth="2" />
      <text x="15" y="3.5" fill="#3b82f6" fontSize="8" fontWeight="black" fontFamily="monospace" className="group-hover:text-white transition-colors">GND (0V)</text>
    </g>
  );
};
