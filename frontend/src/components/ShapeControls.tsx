import { CounterShape, ShapeType } from '../types/counter';

interface ShapeControlsProps {
  shape: CounterShape;
  selectedLegIndex: number | null;
  onChange: (shape: CounterShape) => void;
}

function defaultLegs(type: ShapeType) {
  const newLeg = (w: number, d: number) => ({ id: crypto.randomUUID(), widthIn: w, depthIn: d });
  if (type === 'rectangle') return [newLeg(96, 25)];
  if (type === 'L') return [newLeg(96, 25), newLeg(48, 25)];
  return [newLeg(96, 25), newLeg(48, 25), newLeg(96, 25)];
}

export function ShapeControls({ shape, selectedLegIndex, onChange }: ShapeControlsProps) {
  const setShapeType = (shapeType: ShapeType) => {
    onChange({ ...shape, shapeType, legs: defaultLegs(shapeType) });
  };

  const updateLeg = (field: 'widthIn' | 'depthIn', value: number) => {
    if (selectedLegIndex === null) return;
    const legs = shape.legs.map((leg, i) =>
      i === selectedLegIndex ? { ...leg, [field]: value } : leg
    );
    onChange({ ...shape, legs });
  };

  const selectedLeg = selectedLegIndex !== null ? shape.legs[selectedLegIndex] : null;

  return (
    <div className="shape-controls">
      <div className="controls-section">
        <div className="shape-type-buttons">
          <button
            type="button"
            className={shape.shapeType === 'rectangle' ? 'active' : ''}
            onClick={() => setShapeType('rectangle')}
          >
            Rectangle
          </button>
          <button
            type="button"
            className={shape.shapeType === 'L' ? 'active' : ''}
            onClick={() => setShapeType('L')}
          >
            L-shape
          </button>
          <button
            type="button"
            className={shape.shapeType === 'U' ? 'active' : ''}
            onClick={() => setShapeType('U')}
          >
            U-shape
          </button>
        </div>
      </div>

      {selectedLeg && selectedLegIndex !== null && (
        <div className="controls-section">
          <label>{`Leg ${selectedLegIndex + 1} dimensions`}</label>
          <div className="leg-dims">
            <div>
              <label>Width (in)</label>
              <input
                type="number"
                value={selectedLeg.widthIn}
                min={12}
                max={240}
                onChange={(e) => updateLeg('widthIn', Number(e.target.value))}
              />
            </div>
            <div>
              <label>Depth (in)</label>
              <input
                type="number"
                value={selectedLeg.depthIn}
                min={18}
                max={48}
                onChange={(e) => updateLeg('depthIn', Number(e.target.value))}
              />
            </div>
          </div>
        </div>
      )}

      <div className="controls-section">
        <label>Edge profile</label>
        <select
          value={shape.edgeProfile}
          onChange={(e) => onChange({ ...shape, edgeProfile: e.target.value as CounterShape['edgeProfile'] })}
        >
          <option value="eased">Eased — standard (no charge)</option>
          <option value="beveled">Beveled (+$8/lf)</option>
          <option value="bullnose">Bullnose (+$14/lf)</option>
          <option value="ogee">Ogee (+$22/lf)</option>
        </select>
      </div>

      <div className="controls-section">
        <label>Corner treatment</label>
        <select
          value={shape.cornerType}
          onChange={(e) => onChange({ ...shape, cornerType: e.target.value as CounterShape['cornerType'] })}
        >
          <option value="square">Square (no charge)</option>
          <option value="clipped">Clipped (+$35/corner)</option>
          <option value="radius">Radius (+$65/corner)</option>
        </select>
      </div>

      <div className="controls-section">
        <label>Sinks</label>
        {shape.sinks.map((sink, index) => (
          <div key={sink.id} className="sink-row">
            <select
              value={sink.type}
              onChange={(e) => {
                const sinks = shape.sinks.map((s, i) =>
                  i === index ? { ...s, type: e.target.value as 'undermount' | 'drop-in' } : s
                );
                onChange({ ...shape, sinks });
              }}
            >
              <option value="undermount">Undermount</option>
              <option value="drop-in">Drop-in</option>
            </select>
            <span className="sink-fee">{sink.type === 'undermount' ? '$250' : '$150'}</span>
            <button
              type="button"
              className="danger"
              onClick={() => onChange({ ...shape, sinks: shape.sinks.filter((_, i) => i !== index) })}
            >
              Remove
            </button>
          </div>
        ))}
        {shape.sinks.length < 4 && (
          <button
            type="button"
            className="add-sink-btn"
            onClick={() =>
              onChange({
                ...shape,
                sinks: [...shape.sinks, { id: crypto.randomUUID(), type: 'undermount', legIndex: 0 }],
              })
            }
          >
            Add sink
          </button>
        )}
      </div>
    </div>
  );
}
