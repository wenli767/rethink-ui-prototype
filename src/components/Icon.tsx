import React from 'react';
import { ICONS } from './iconData';

interface IconProps {
  name: string;
  size?: number;
  className?: string;
  color?: string;
  style?: React.CSSProperties;
}

export const Icon: React.FC<IconProps> = ({ name, size = 24, className, color, style }) => {
  const def = ICONS[name];
  if (!def) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color || 'currentColor'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        style={style}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox={def.viewBox}
      className={className}
      style={{ color, flexShrink: 0, ...style }}
      aria-hidden="true"
    >
      {def.paths.map((p, idx) => (
        <path
          key={idx}
          d={p.d}
          fill={p.fill ?? 'currentColor'}
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          strokeLinecap={p.strokeLinecap}
          strokeLinejoin={p.strokeLinejoin}
          fillRule={p.fillRule}
          fillOpacity={p.fillOpacity}
          strokeOpacity={p.strokeOpacity}
          transform={p.transform}
        />
      ))}
    </svg>
  );
};
