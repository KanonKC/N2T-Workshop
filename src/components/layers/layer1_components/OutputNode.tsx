import React from 'react';

interface OutputNodeProps {
  isOut5V: boolean;
  outVoltage: string;
  onClick?: () => void;
}

export const OutputNode: React.FC<OutputNodeProps> = ({
  isOut5V,
  outVoltage,
  onClick
}) => {
  return (
    <g transform="translate(450, 140)" className="cursor-pointer select-none group" onClick={onClick}>
      <circle cx="0" cy="0" r="18" fill="#0b0f19" stroke={isOut5V ? "#ef4444" : "#3b82f6"} strokeWidth="2.5" style={{ filter: 'url(#neon-glow-phys)' }} />
      <text x="0" y="4.5" textAnchor="middle" fill={isOut5V ? "#ef4444" : "#3b82f6"} fontSize="11.5" fontWeight="black" fontFamily="monospace">
        {outVoltage}
      </text>
      <text x="0" y="-24" textAnchor="middle" fill="#94a3b8" fontSize="8.5" fontWeight="black" fontFamily="monospace">OUTPUT</text>
      <text x="0" y="27" textAnchor="middle" fill={isOut5V ? "#ef4444" : "#3b82f6"} fontSize="7.5" fontWeight="bold" fontFamily="sans-serif" className="group-hover:fill-white transition-colors">
        {isOut5V ? "สถานะ: 1 (HIGH)" : "สถานะ: 0 (LOW)"}
      </text>
    </g>
  );
};
