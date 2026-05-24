import React from 'react';

interface TransistorSymbolProps {
  x: number;
  y: number;
  type: 'PMOS' | 'NMOS';
  label: string;
  tag: string;
  isOn: boolean;
  gateActive: boolean;
  onToggle: () => void;
}

export const TransistorSymbol: React.FC<TransistorSymbolProps> = ({
  x,
  y,
  type,
  label,
  tag,
  isOn,
  gateActive,
  onToggle
}) => {
  const activeColor = type === 'PMOS' ? '#ef4444' : '#3b82f6';
  const strokeColor = isOn ? activeColor : '#475569';
  const gateStroke = gateActive ? (type === 'PMOS' ? '#ef4444' : '#3b82f6') : '#334155';
  const flowGlow = isOn ? { filter: 'url(#neon-glow-phys)' } : undefined;

  return (
    <g transform={`translate(${x}, ${y})`} className="cursor-pointer select-none group" onClick={onToggle}>
      {/* Clickable Hover Backdrop */}
      <rect x="-42" y="-22" width="84" height="44" fill="transparent" />
      
      {/* Insulator line (Gate channel separator) */}
      <line x1="-15" y1="-12" x2="-15" y2="12" stroke="#161b26" strokeWidth="5.5" />
      <line x1="-15" y1="-12" x2="-15" y2="12" stroke={gateStroke} strokeWidth="1.5" />
      
      {/* Gate Metal Plate */}
      <line x1="-20" y1="-14" x2="-20" y2="14" stroke={gateStroke} strokeWidth="2.2" />
      
      {/* Channel Silicon Boundary */}
      <line x1="-10" y1="-15" x2="-10" y2="15" stroke="#475569" strokeWidth="2.5" />
      
      {/* Source and Drain contacts */}
      <line x1="-10" y1="-10" x2="10" y2="-10" stroke="#475569" strokeWidth="2.2" />
      <line x1="-10" y1="10" x2="10" y2="10" stroke="#475569" strokeWidth="2.2" />
      
      {/* Bulk Arrow indicator */}
      {type === 'PMOS' ? (
        // Arrow pointing out (left to right)
        <path d="M -10 0 L -4 -3.5 L -4 3.5 Z" fill={gateStroke} />
      ) : (
        // Arrow pointing in (right to left)
        <path d="M -4 0 L -10 -3.5 L -10 3.5 Z" fill={gateStroke} />
      )}
      
      {/* Gate connection bubble for PMOS */}
      {type === 'PMOS' ? (
        <g>
          <circle cx="-25" cy="0" r="3.2" fill="#0b0f19" stroke={gateStroke} strokeWidth="1.8" />
          <line x1="-35" y1="0" x2="-28" y2="0" stroke={gateStroke} strokeWidth="2" />
        </g>
      ) : (
        <line x1="-35" y1="0" x2="-20" y2="0" stroke={gateStroke} strokeWidth="2" />
      )}

      {/* Pivoting switch blade contact */}
      {isOn ? (
        // Closed straight line connecting Source and Drain channels
        <line x1="0" y1="-10" x2="0" y2="10" stroke={strokeColor} strokeWidth="3" style={flowGlow} />
      ) : (
        // Angled open switch blade
        <line x1="0" y1="-10" x2="12" y2="6" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
      )}

      {/* Terminal labels in monospace */}
      <text x="14" y="-12" fill="#475569" fontSize="7" fontWeight="bold" fontFamily="monospace">S</text>
      <text x="14" y="15" fill="#475569" fontSize="7" fontWeight="bold" fontFamily="monospace">D</text>
      <text x="-25" y="19" fill="#475569" fontSize="7" fontWeight="bold" fontFamily="monospace">G</text>

      {/* Text annotations */}
      <text x="25" y="2" fill="#e2e8f0" fontSize="9" fontWeight="extrabold" fontFamily="monospace" className="group-hover:fill-cyber-cyan transition-colors">{label}</text>
      <text x="25" y="-7" fill="#64748b" fontSize="7" fontFamily="sans-serif">{tag}</text>
      <text x="25" y="11" fill={isOn ? "#10b981" : "#f43f5e"} fontSize="7" fontWeight="black" fontFamily="sans-serif">
        {isOn ? "ON (นำกระแส)" : "OFF (ตัดกระแส)"}
      </text>
    </g>
  );
};
