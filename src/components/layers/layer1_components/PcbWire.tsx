import React from 'react';

interface PcbWireProps {
  d: string;
  color: 'red' | 'blue' | 'gray';
  width?: number;
  surgeActive?: boolean;
}

export const PcbWire: React.FC<PcbWireProps> = ({ d, color, width = 2.5, surgeActive = false }) => {
  let strokeColor = '#090d16'; // trace background
  let coreColor = '#272d3d'; // inactive gray
  let coreWidth = width;
  let className = '';
  let style: React.CSSProperties | undefined = undefined;

  if (color === 'red') {
    coreColor = '#ef4444'; // bright red for 5V
    className = 'animate-signal-red';
    style = { filter: 'url(#neon-glow-phys)' };
  } else if (color === 'blue') {
    coreColor = '#3b82f6'; // bright blue for 0V / GND
    className = 'animate-signal-blue';
    style = { filter: 'url(#neon-glow-phys)' };
  }

  if (surgeActive) {
    style = { filter: 'url(#neon-glow-phys-surge)' };
    className += ' animate-signal-surge';
  }

  return (
    <g>
      {/* PCB Track Background */}
      <path
        d={d}
        fill="none"
        stroke={strokeColor}
        strokeWidth={width + 3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={d}
        fill="none"
        stroke="#1e293b"
        strokeWidth={width + 1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Signal Conductor Core */}
      <path
        d={d}
        fill="none"
        stroke={coreColor}
        strokeWidth={coreWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        style={style}
      />
    </g>
  );
};
