import React from 'react';

interface SkeuomorphicSwitchProps {
  cx: number;
  cy: number;
  value: number;
  label: string;
  onToggle: () => void;
}

export const SkeuomorphicSwitch: React.FC<SkeuomorphicSwitchProps> = ({
  cx,
  cy,
  value,
  label,
  onToggle
}) => {
  const isOn = value === 1;
  return (
    <g transform={`translate(${cx}, ${cy})`} className="cursor-pointer select-none group" onClick={onToggle}>
      {/* Panel Base Plate */}
      <rect x="-24" y="-20" width="48" height="40" rx="6" fill="#0b0f19" stroke="#334155" strokeWidth="1.5" className="group-hover:stroke-cyber-pink transition-all" />
      <rect x="-21" y="-17" width="42" height="34" rx="4" fill="#070a12" stroke="#1e293b" strokeWidth="1" />
      
      {/* Mechanical Switch Socket Ring */}
      <circle cx="0" cy="0" r="9.5" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
      
      {/* Pivot Toggle Arm Lever */}
      {isOn ? (
        // Angled up/right (5V)
        <g transform="rotate(22)">
          <line x1="0" y1="0" x2="16" y2="-12" stroke="#64748b" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="0" y1="0" x2="16" y2="-12" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="-12" r="4.5" fill="#ef4444" style={{ filter: 'url(#neon-glow-phys)' }} />
        </g>
      ) : (
        // Angled down/left (0V)
        <g transform="rotate(-22)">
          <line x1="0" y1="0" x2="-16" y2="-12" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="0" y1="0" x2="-16" y2="-12" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <circle cx="-16" cy="-12" r="4.5" fill="#3b82f6" style={{ filter: 'url(#neon-glow-phys)' }} />
        </g>
      )}

      {/* Status Indicator Micro LED */}
      <circle cx="0" cy="-13" r="2.2" fill={isOn ? "#ef4444" : "#3b82f6"} style={{ filter: 'url(#neon-glow-phys)' }} />
      
      {/* Labels */}
      <text x="0" y="30" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold" fontFamily="sans-serif">{label}</text>
      <text x="0" y="-23" textAnchor="middle" fill={isOn ? "#ef4444" : "#3b82f6"} fontSize="9" fontWeight="black" fontFamily="monospace">
        {isOn ? "5V" : "0V"}
      </text>
    </g>
  );
};
