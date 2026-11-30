// src/components/sparkline.tsx
// A tiny line chart. Give it a list of numbers and it draws the line.

import Svg, { Polyline } from 'react-native-svg';

type Props = {
  data: number[];
  width?: number;
  height?: number;
  color: string;
};

export function Sparkline({ data, width = 64, height = 28, color }: Props) {
  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 3; // keeps the line from touching the edges

  const points = data
    .map((value, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = pad + (1 - (value - min) / range) * (height - pad * 2);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <Svg width={width} height={height}>
      <Polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}
