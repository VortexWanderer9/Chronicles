'use client';
import { useCallback, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Panel,
  MarkerType,
  type Node,
  type Edge,
  type NodeProps,
  type EdgeProps,
  Handle,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  buildGraphNodesAndEdges,
  entityColor,
  getEntityById,
  ENTITY_TYPE_LABELS,
} from '@chronicles/data';
import { useRouter } from 'next/navigation';

type CustomNodeData = {
  id: string;
  label: string;
  type: string;
  nepaliName?: string;
};

function CustomNode({ data, selected }: NodeProps) {
  const d = data as CustomNodeData;
  const router = useRouter();
  const color = entityColor(d.type as string);
  return (
    <div
      onClick={() => router.push(`/entity/${d.id}`)}
      className={`cursor-pointer rounded-xl border-2 backdrop-blur-sm transition-all ${
        selected ? 'scale-105 shadow-2xl' : ''
      }`}
      style={{
        borderColor: selected ? color : `${color}77`,
        background: `linear-gradient(180deg, ${color}14, #0b1120e6)`,
        boxShadow: selected ? `0 0 24px ${color}66` : undefined,
        minWidth: 180,
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: color }} />
      <div className="px-3 pt-2.5 pb-2">
        <div className="flex items-center gap-2 mb-1">
          <span className="h-2 w-2 rounded-full" style={{ background: color }} />
          <span className="text-[9px] uppercase tracking-[0.2em] font-semibold" style={{ color }}>
            {ENTITY_TYPE_LABELS[d.type as string] ?? d.type}
          </span>
        </div>
        <p className="text-[13px] font-semibold text-cyber-text leading-tight line-clamp-2">
          {d.label}
        </p>
        {d.nepaliName && (
          <p className="mt-0.5 text-[10.5px] text-cyber-muted truncate">{d.nepaliName}</p>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: color }} />
    </div>
  );
}

function CustomEdge({ sourceX, sourceY, targetX, targetY, source, target, label, markerEnd, style }: EdgeProps) {
  const sourceColor = entityColor(getEntityById(source)?.type ?? '');
  const targetColor = entityColor(getEntityById(target)?.type ?? '');
  const midX = (sourceX + targetX) / 2;
  const midY = (sourceY + targetY) / 2 - Math.abs(targetX - sourceX) * 0.15;
  return (
    <>
      <path
        d={`M ${sourceX} ${sourceY} Q ${midX} ${midY} ${targetX} ${targetY}`}
        fill="none"
        stroke="url(#edge-grad)"
        strokeWidth={1.4}
        style={style}
        markerEnd={markerEnd}
      />
      <defs>
        <linearGradient id="edge-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={sourceColor} stopOpacity="0.8" />
          <stop offset="100%" stopColor={targetColor} stopOpacity="0.8" />
        </linearGradient>
      </defs>
                {label && typeof label === 'string' && (
        <g transform={`translate(${midX}, ${midY})`}>
          <foreignObject x={-90} y={-10} width={180} height={20}>
            <div className="flex justify-center">
              <span
                className="rounded-full border border-cyber-border/60 bg-cyber-bg/90 px-2 py-0.5 text-[9px] uppercase tracking-[0.18em] text-cyber-muted"
                style={{ backdropFilter: 'blur(4px)' }}
              >
                {label.replace(/_/g, ' ').slice(0, 20)}
              </span>
            </div>
          </foreignObject>
        </g>
      )}
    </>
  );
}

export function KnowledgeGraphView({ centerEntityId, depth = 2 }: { centerEntityId?: string; depth?: number }) {
  const [depthState, setDepthState] = useState(depth);
  const { nodes: rawNodes, edges: rawEdges } = useMemo(
    () => buildGraphNodesAndEdges(centerEntityId, depthState),
    [centerEntityId, depthState]
  );

  const nodes = useMemo<Node[]>(
    () =>
      rawNodes.map((n, i) => {
        const e = getEntityById(n.id);
        const angle = (i / Math.max(1, rawNodes.length)) * Math.PI * 2;
        const radius = 160 + ((i % 5) * 80);
        return {
          id: n.id,
          type: 'custom',
          position:
            centerEntityId && n.id === centerEntityId
              ? { x: 0, y: 0 }
              : {
                  x: Math.cos(angle) * radius + (i * 17) % 60,
                  y: Math.sin(angle) * radius + (i * 31) % 60,
                },
          data: {
            id: n.id,
            label: n.label,
            type: n.type,
            nepaliName: e?.nepaliName,
          },
        };
      }),
    [rawNodes, centerEntityId]
  );

  const edges = useMemo<Edge[]>(
    () =>
      rawEdges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        type: 'custom',
        markerEnd: { type: MarkerType.ArrowClosed, color: '#334155' },
        animated: false,
      })),
    [rawEdges]
  );

  const nodeTypes = useMemo(() => ({ custom: CustomNode }), []);
  const edgeTypes = useMemo(() => ({ custom: CustomEdge }), []);

  const onInit = useCallback((instance: unknown) => {
    if (!centerEntityId) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const inst = instance as any;
    if (inst?.fitView) inst.fitView({ padding: 0.2, duration: 400 });
  }, [centerEntityId]);

  return (
    <div className="relative h-[78vh] min-h-[620px] w-full rounded-xl border border-cyber-border bg-cyber-bg/70 overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        onInit={onInit}
        proOptions={{ hideAttribution: true }}
        colorMode="dark"
        panOnScroll
        minZoom={0.2}
        maxZoom={2.2}
      >
        <Background gap={28} color="#1e293b" style={{ opacity: 0.6 }} />
        <Controls className="!bg-cyber-panel/80 !border-cyber-border !text-cyber-text" />
        <MiniMap
          pannable
          zoomable
          nodeColor={(n) => entityColor((n.data?.type as string) ?? '')}
          maskColor="rgba(3,7,18,0.6)"
          className="!bg-cyber-panel/80 !border-cyber-border"
        />
        <Panel position="top-left">
          <div className="panel !rounded-lg p-3 space-y-2 !backdrop-blur-md">
            <p className="text-[10px] uppercase tracking-[0.2em] text-cyber-muted font-semibold">
              Knowledge Graph
            </p>
            <p className="text-[12px] text-cyber-text leading-snug">
              {centerEntityId
                ? `Subgraph centered on "${getEntityById(centerEntityId)?.name}"`
                : 'Full Nepali history graph'}
            </p>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="text-cyber-muted">Depth</span>
              {[1, 2, 3].map((d) => (
                <button
                  key={d}
                  onClick={() => setDepthState(d)}
                  className={`h-6 w-6 rounded-md text-xs transition ${
                    depthState === d
                      ? 'bg-cyber-primary/20 text-cyber-primary'
                      : 'bg-cyber-surface text-cyber-muted hover:text-cyber-text'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <p className="text-[10.5px] text-cyber-muted">
              <span className="text-cyber-primary">{rawNodes.length}</span> nodes · <span className="text-cyber-magenta">{rawEdges.length}</span> edges
            </p>
            <p className="text-[10px] text-cyber-muted leading-snug">
              Click any node to open its entity page. Scroll to zoom, drag to pan.
            </p>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
}
