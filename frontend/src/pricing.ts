import { CounterShape, EdgeProfile, CornerType } from './types/counter';

export interface PriceLineItem {
  label: string;
  amount: number;
}

export interface PriceBreakdown {
  lineItems: PriceLineItem[];
  total: number;
}

const MATERIAL_PRICE_PER_SQFT: Record<string, number> = {
  Granite: 55,
  Quartz: 65,
  Marble: 80,
};

const EDGE_PRICE_PER_LF: Record<EdgeProfile, number> = {
  eased: 0,
  beveled: 8,
  bullnose: 14,
  ogee: 22,
};

const CORNER_PRICE: Record<CornerType, number> = {
  square: 0,
  clipped: 35,
  radius: 65,
};

const SINK_FEE: Record<'undermount' | 'drop-in', number> = {
  undermount: 250,
  'drop-in': 150,
};

const CORNER_COUNT_BY_SHAPE: Record<CounterShape['shapeType'], number> = {
  rectangle: 4,
  L: 6,
  U: 8,
};

function totalAreaSqFt(shape: CounterShape): number {
  const sqIn = shape.legs.reduce((sum, leg) => sum + leg.widthIn * leg.depthIn, 0);
  return sqIn / 144;
}

function perimeterFt(shape: CounterShape): number {
  const perimeterIn = shape.legs.reduce((sum, leg) => sum + 2 * (leg.widthIn + leg.depthIn), 0);
  return perimeterIn / 12;
}

export function calculatePrice(shape: CounterShape): PriceBreakdown {
  const lineItems: PriceLineItem[] = [];

  if (shape.legs.length === 0) {
    return { lineItems, total: 0 };
  }

  const areaSqFt = totalAreaSqFt(shape);
  const materialRate = MATERIAL_PRICE_PER_SQFT[shape.material] ?? 0;
  const materialCost = areaSqFt * materialRate;
  lineItems.push({
    label: `${shape.material} (${areaSqFt.toFixed(1)} sqft)`,
    amount: materialCost,
  });

  const edgeRate = EDGE_PRICE_PER_LF[shape.edgeProfile];
  if (edgeRate > 0) {
    const lf = perimeterFt(shape);
    const edgeCost = lf * edgeRate;
    lineItems.push({
      label: `${capitalize(shape.edgeProfile)} edge (${lf.toFixed(1)} lf)`,
      amount: edgeCost,
    });
  }

  const cornerRate = CORNER_PRICE[shape.cornerType];
  if (cornerRate > 0) {
    const cornerCount = CORNER_COUNT_BY_SHAPE[shape.shapeType];
    const cornerCost = cornerCount * cornerRate;
    lineItems.push({
      label: `${capitalize(shape.cornerType)} corners ×${cornerCount}`,
      amount: cornerCost,
    });
  }

  for (const sink of shape.sinks) {
    lineItems.push({
      label: `${capitalize(sink.type)} sink`,
      amount: SINK_FEE[sink.type],
    });
  }

  const total = lineItems.reduce((sum, item) => sum + item.amount, 0);
  return { lineItems, total };
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
