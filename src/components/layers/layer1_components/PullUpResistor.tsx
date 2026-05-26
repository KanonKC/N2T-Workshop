import React from 'react';
import { PcbWire } from './PcbWire';

interface PullUpResistorProps {
  isOut5V: boolean;
  surgeActive?: boolean;
}

export const PullUpResistor: React.FC<PullUpResistorProps> = ({ isOut5V, surgeActive = false }) => {
  return (
    <g>
      <PcbWire d="M 340 30 L 340 60" color="red" width={1.5} surgeActive={surgeActive} />
      {/* Resistor zigzag */}
      <path
        d="M 340 60 L 335 63 L 345 68 L 335 73 L 345 78 L 335 83 L 345 88 L 340 91 L 340 140"
        fill="none"
        stroke={isOut5V ? "#ef4444" : "#475569"}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <PcbWire d="M 340 140 L 390 140" color={isOut5V ? 'red' : 'blue'} width={1.5} surgeActive={surgeActive} />
      <text x="350" y="78" fill="#64748b" fontSize="7.5" fontFamily="monospace">10kΩ</text>
      <text x="350" y="68" fill="#64748b" fontSize="7" fontFamily="sans-serif">Pull-up</text>
    </g>
  );
};
