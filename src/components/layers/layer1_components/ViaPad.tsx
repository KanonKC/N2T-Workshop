import React from 'react';

interface ViaPadProps {
  cx: number;
  cy: number;
  activeColor?: string;
  onClick?: () => void;
}

export const ViaPad: React.FC<ViaPadProps> = ({
  cx,
  cy,
  activeColor = '#f59e0b',
  onClick
}) => {
  return (
    <g className="cursor-pointer" onClick={onClick}>
      <circle cx={cx} cy={cy} r="6.5" fill="#1e293b" stroke="#334155" strokeWidth="1" />
      <circle cx={cx} cy={cy} r="4" fill="#0f172a" stroke={activeColor} strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r="1.5" fill={activeColor} />
    </g>
  );
};
