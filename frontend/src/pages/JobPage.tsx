import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { Job, getJob, updateJob } from '../api';
import { CounterShape } from '../types/counter';
import { calculatePrice } from '../pricing';
import { CounterCanvas } from '../components/CounterCanvas';
import { ShapeControls } from '../components/ShapeControls';
import { PriceSummary } from '../components/PriceSummary';

function defaultShape(material: string): CounterShape {
  return {
    shapeType: 'rectangle',
    legs: [{ id: crypto.randomUUID(), widthIn: 96, depthIn: 25 }],
    edgeProfile: 'eased',
    cornerType: 'square',
    sinks: [],
    material,
  };
}

export function JobPage() {
  const id = Number(useParams().id);
  const { data: job, error } = useQuery({ queryKey: ['jobs', id], queryFn: () => getJob(id) });

  if (error) return <p className="errors">{error.message}</p>;
  if (!job) return <p>Loading…</p>;

  return <JobTool job={job} />;
}

function JobTool({ job }: { job: Job }) {
  const queryClient = useQueryClient();

  const [shape, setShape] = useState<CounterShape>(() => {
    try {
      const parsed = JSON.parse(job.shapeJson ?? '{}');
      if (parsed.legs && parsed.legs.length > 0) return parsed as CounterShape;
    } catch {
      // fall through to default shape
    }
    return defaultShape(job.material);
  });
  const [selectedLegIndex, setSelectedLegIndex] = useState<number | null>(0);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  const saveMutation = useMutation({
    mutationFn: () => updateJob({ ...job, shapeJson: JSON.stringify(shape) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs', job.id] });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    },
    onError: () => {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    },
  });

  const breakdown = calculatePrice(shape);

  return (
    <>
      <div className="job-header">
        <div className="job-header-left">
          <div className="job-breadcrumb"><Link to="/">← Jobs</Link></div>
          <h1>{job.customerName}</h1>
          <span className="material-badge">{job.material}</span>
        </div>
      </div>

      <div className="job-canvas-wrap">
        <div className="job-tool">
          <div className="canvas-pane panel">
            <div className="panel-title">Counter Layout</div>
            <CounterCanvas shape={shape} selectedLegIndex={selectedLegIndex} onSelectLeg={setSelectedLegIndex} />
          </div>
          <div className="controls-pane panel">
            <div className="panel-title">Options</div>
            <ShapeControls shape={shape} selectedLegIndex={selectedLegIndex} onChange={setShape} />
          </div>
          <div className="price-pane panel">
            <div className="panel-title">Quote</div>
            <PriceSummary breakdown={breakdown} />
          </div>
        </div>

        <div className="save-bar">
          <button className="primary" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? 'Saving...' : 'Save quote'}
          </button>
          {saveStatus === 'saved' && <span className="saved-confirm">Saved</span>}
          {saveStatus === 'error' && <span className="save-error">Save failed, try again</span>}
        </div>
      </div>
    </>
  );
}
