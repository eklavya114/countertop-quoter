import { CounterShape } from '../types/counter';

interface CounterCanvasProps {
  shape: CounterShape;
  selectedLegIndex: number | null;
  onSelectLeg: (index: number) => void;
}

const SCALE = 4;

interface LegRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function computeLegRects(shape: CounterShape): LegRect[] {
  const legs = shape.legs;
  if (shape.shapeType === 'rectangle' && legs[0]) {
    return [{ x: 0, y: 0, width: legs[0].widthIn * SCALE, height: legs[0].depthIn * SCALE }];
  }
  if (shape.shapeType === 'L' && legs[0] && legs[1]) {
    return [
      { x: 0, y: 0, width: legs[0].widthIn * SCALE, height: legs[0].depthIn * SCALE },
      {
        x: (legs[0].widthIn - legs[1].depthIn) * SCALE,
        y: legs[0].depthIn * SCALE,
        width: legs[1].depthIn * SCALE,
        height: legs[1].widthIn * SCALE,
      },
    ];
  }
  if (shape.shapeType === 'U' && legs[0] && legs[1] && legs[2]) {
    return [
      { x: 0, y: 0, width: legs[0].widthIn * SCALE, height: legs[0].depthIn * SCALE },
      {
        x: legs[0].depthIn * SCALE,
        y: legs[0].depthIn * SCALE,
        width: legs[1].widthIn * SCALE,
        height: legs[1].depthIn * SCALE,
      },
      {
        x: (legs[0].widthIn + legs[1].widthIn) * SCALE - legs[2].depthIn * SCALE,
        y: 0,
        width: legs[2].depthIn * SCALE,
        height: legs[2].widthIn * SCALE,
      },
    ];
  }
  return [];
}

export function CounterCanvas({ shape, selectedLegIndex, onSelectLeg }: CounterCanvasProps) {
  const rects = computeLegRects(shape);

  const maxX = Math.max(0, ...rects.map((r) => r.x + r.width));
  const maxY = Math.max(0, ...rects.map((r) => r.y + r.height));
  const pad = 32;
  const viewBox = `-${pad} -${pad} ${maxX + pad * 2} ${maxY + pad * 2}`;

  return (
    <div className="counter-canvas">
      <svg viewBox={viewBox} width="100%" style={{ aspectRatio: `${maxX + pad * 2} / ${maxY + pad * 2}` }}>
        {rects.map((rect, index) => {
          const leg = shape.legs[index];
          const selected = selectedLegIndex === index;
          return (
            <g key={leg.id}>
              <rect
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                rx={4}
                fill={selected ? '#1a4023' : '#0f2d16'}
                stroke="#1DB954"
                strokeWidth={selected ? 3 : 2}
                style={{ cursor: 'pointer' }}
                onClick={() => onSelectLeg(index)}
              />
              <rect
                x={rect.x + 4}
                y={rect.y + 4}
                width={rect.width - 8}
                height={rect.height - 8}
                rx={4}
                fill="none"
                stroke="rgba(29,185,84,0.25)"
                strokeWidth={8}
                style={{ pointerEvents: 'none' }}
              />
              <text
                x={rect.x + rect.width / 2}
                y={rect.y + rect.height / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={13}
                fontWeight={700}
                letterSpacing={0.5}
                fill="#1DB954"
                style={{ pointerEvents: 'none' }}
              >
                {`${leg.widthIn}" wide · ${leg.depthIn}" deep`}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
