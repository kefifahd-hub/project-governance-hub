import { useEffect, useRef, useState } from 'react';
import { NODE_TYPES } from './nodeTypes';

// Auto-laid-out read-only flowchart of a workflow's ordered steps: dotted canvas,
// rounded stage boxes and curved connectors, matching the Change Workflow canvas.
// The drawing scales to the space available so the whole flow stays visible.
const NODE_W = 172;
const GAP_X = 64;
const PAD = 40;
const NODE_H = 56;
const TOP = 78;
const CANVAS_H = 230;
const MAX_SCALE = 1.25;

export default function WorkflowFlowchart({ nodes = [], onSelect, selectedId }) {
  const stepX = NODE_W + GAP_X;
  const width = nodes.length ? PAD * 2 + nodes.length * stepX - GAP_X : 0;
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !width) return;
    const update = () => {
      const avail = el.clientWidth - 2;
      if (avail > 0) setScale(Math.min(MAX_SCALE, avail / width));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  if (nodes.length === 0) {
    return (
      <div className="text-center py-16 rounded-xl border-2 border-dashed" style={{ borderColor: 'rgba(202,220,252,0.15)' }}>
        <p className="text-sm" style={{ color: '#64748b' }}>Add steps from the palette to see the flowchart</p>
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="rounded-xl border overflow-hidden"
      style={{ background: 'rgba(15,23,42,0.5)', borderColor: 'rgba(202,220,252,0.1)', height: CANVAS_H * scale }}
    >
      <div
        className="relative"
        style={{
          width,
          height: CANVAS_H,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          backgroundImage: 'radial-gradient(rgba(202,220,252,0.07) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <svg className="absolute inset-0 pointer-events-none" style={{ width: '100%', height: '100%' }}>
          {nodes.slice(1).map((node, i) => {
            const x1 = PAD + i * stepX + NODE_W;
            const y1 = TOP + NODE_H / 2;
            const x2 = PAD + (i + 1) * stepX;
            const y2 = y1;
            const midX = (x1 + x2) / 2;
            return (
              <g key={`conn_${node.id}`}>
                <path
                  d={`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2 - 2} ${y2}`}
                  stroke="rgba(0,168,150,0.45)"
                  strokeWidth="2"
                  fill="none"
                />
                <polygon points={`${x2 - 8},${y2 - 4} ${x2 - 8},${y2 + 4} ${x2},${y2}`} fill="rgba(0,168,150,0.7)" />
              </g>
            );
          })}
        </svg>

        {nodes.map((node, index) => {
          const def = NODE_TYPES[node.type] || NODE_TYPES.task;
          const Icon = def.icon;
          const isSelected = node.id === selectedId;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelect(node.id)}
              className="absolute text-left transition-all"
              style={{ left: PAD + index * stepX, top: TOP, width: NODE_W }}
              title={[node.assignee, node.durationDays > 0 ? `${node.durationDays}d` : null].filter(Boolean).join(' · ')}
            >
              <div
                className="rounded-lg px-2.5 py-2 flex items-center gap-2"
                style={{
                  background: isSelected ? 'rgba(0,168,150,0.2)' : 'rgba(30,39,97,0.8)',
                  border: `2px solid ${isSelected ? '#00A896' : def.color}`,
                }}
              >
                <Icon className="w-4 h-4 shrink-0" style={{ color: def.color }} />
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: '#CADCFC' }}>{node.label}</div>
                  {node.assignee && (
                    <div className="text-[10px] truncate" style={{ color: '#64748b' }}>{node.assignee}</div>
                  )}
                </div>
              </div>
              <div className="text-xs text-center mt-0.5 truncate" style={{ color: def.color }}>
                {def.label}
                {node.durationDays > 0 && <span style={{ color: '#475569' }}> · {node.durationDays}d</span>}
              </div>
              {node.condition && (
                <div className="text-[10px] text-center mt-0.5 truncate italic" style={{ color: '#06B6D4' }}>⚡ {node.condition}</div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}