export type ShapeType = 'rectangle' | 'L' | 'U';

export type EdgeProfile = 'eased' | 'beveled' | 'bullnose' | 'ogee';

export type CornerType = 'square' | 'clipped' | 'radius';

export type SinkType = 'undermount' | 'drop-in';

export interface Leg {
  id: string;
  widthIn: number;
  depthIn: number;
}

export interface Sink {
  id: string;
  type: SinkType;
  legIndex: number;
}

export interface CounterShape {
  shapeType: ShapeType;
  material: string;
  legs: Leg[];
  edgeProfile: EdgeProfile;
  cornerType: CornerType;
  sinks: Sink[];
}
