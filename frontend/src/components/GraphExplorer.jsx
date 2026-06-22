import React, { useState, useEffect, useRef } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

const NODE_COLORS = {
  Company:    '#f97316', // orange  — your company
  Competitor: '#ef4444', // red     — rival companies
  Market:     '#8b5cf6', // purple  — industry segments
  Product:    '#22c55e', // green   — products
  Department: '#0ea5e9', // blue    — internal teams
  Event:      '#64748b', // slate   — events
  User:       '#3b82f6', // blue
  Cohort:     '#14b8a6', // teal
  Region:     '#84cc16', // lime
  Crop:       '#a16207', // brown
  Topic:      '#10b981', // emerald
  Source:     '#0ea5e9', // sky
  Evidence:   '#8b5cf6', // violet
  Recommendation: '#ef4444', // red
  LearningModule: '#f59e0b', // amber
  Interest:   '#10b981',
  Intent:     '#ef4444',
  Asset:      '#8b5cf6',
  Trait:      '#f59e0b',
  Message:    '#ec4899', // pink/rose
  Person:     '#f59e0b', // amber
  default:    '#94a3b8',
};

const NODE_SIZE = {
  User: 12,
  Recommendation: 11,
  LearningModule: 10,
  Cohort: 10,
  Topic: 9,
  Evidence: 8,
  Source: 8,
  Event: 7,
  default: 8,
};


export default function GraphExplorer({ data, onNodeClick }) {
  const containerRef = useRef();
  const graphRef = useRef();
  const [dims, setDims] = useState({ width: 0, height: 0 });
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [hoveredNode, setHoveredNode] = useState(null);

  /* ── Resize observer ── */
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setDims({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ── Transform API data → graph format ── */
  useEffect(() => {
    if (!data?.results?.length) return;

    const nodeMap = new Map();
    const links = [];

    data.results.forEach(res => {
      if (!res.node) return;
      const id = res.node.name ?? res.node.id;
      if (!nodeMap.has(id)) {
        const type = res.node.type ?? 'Entity';
        nodeMap.set(id, {
          id,
          name: res.node.name,
          type,
          color: NODE_COLORS[type] ?? NODE_COLORS.default,
          val: NODE_SIZE[type] ?? NODE_SIZE.default,
        });
      }
    });

    const nodes = [...nodeMap.values()];

    const edge = (src, tgt, label) => src && tgt && links.push({ source: src.id, target: tgt.id, label });

    // Incorporate dynamic links directly from backend payload
    if (data?.links) {
      data.links.forEach(l => {
        // Handle case where ForceGraph2D mutated previous references
        const srcId = typeof l.source === 'object' ? l.source.id : l.source;
        const tgtId = typeof l.target === 'object' ? l.target.id : l.target;
        
        const s = nodes.find(n => n.id === srcId);
        const t = nodes.find(n => n.id === tgtId);
        if (s && t) {
          edge(s, t, l.type || 'RELATED');
        }
      });
    }

    setGraphData({ nodes, links });
  }, [data]);

  useEffect(() => {
    if (graphData.nodes.length > 0) {
      const graph = graphRef.current;
      graph?.d3Force?.('charge')?.strength?.(-220);
      graph?.d3Force?.('link')?.distance?.(95);
      graph?.d3Force?.('center')?.strength?.(0.05);
      graph?.d3ReheatSimulation?.();
      setTimeout(fitView, 100);
    }
  }, [graphData]);

  const zoomIn  = () => graphRef.current?.zoom(graphRef.current.zoom() * 1.3, 300);
  const zoomOut = () => graphRef.current?.zoom(graphRef.current.zoom() / 1.3, 300);
  const fitView = () => graphRef.current?.zoomToFit(400, 40);

  return (
    <div ref={containerRef} className="card graph-container">

      {/* Controls */}
      <div className="graph-controls">
        <button className="graph-btn" onClick={zoomIn}  title="Zoom in">
          <ZoomIn size={14} />
        </button>
        <button className="graph-btn" onClick={zoomOut} title="Zoom out">
          <ZoomOut size={14} />
        </button>
        <button className="graph-btn" onClick={fitView} title="Fit view">
          <Maximize2 size={14} />
        </button>
      </div>

      {/* Badge */}
      <div className="graph-canvas-label">
        <span style={{
          width: 6, height: 6, borderRadius: '50%',
          background: graphData.nodes.length ? '#22c55e' : '#94a3b8',
          display: 'inline-block', flexShrink: 0
        }} />
        <span>{graphData.nodes.length} entities</span>
      </div>

      {/* Legend */}
      <div style={{
        position: 'absolute', bottom: 14, left: 14, zIndex: 10,
        display: 'flex', gap: 8, flexWrap: 'wrap',
      }}>
        {Object.entries(NODE_COLORS)
          .filter(([k]) => k !== 'default' && graphData.nodes.some(n => n.type === k))
          .map(([type, color]) => (
          <div key={type} style={{
            display: 'flex', alignItems: 'center', gap: 5,
            background: 'white', border: '1px solid #e2e8f0',
            borderRadius: 20, padding: '3px 8px',
            fontSize: 10, fontWeight: 600, color: '#475569',
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
          }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
            {type}
          </div>
        ))}
      </div>

      {/* Graph */}
      {dims.width > 0 && (
        <ForceGraph2D
          ref={graphRef}
          width={dims.width}
          height={dims.height}
          graphData={graphData}
          backgroundColor="#ffffff"
          linkColor={() => '#cbd5e1'}
          linkWidth={1.5}
          nodeRelSize={5}
          onNodeClick={onNodeClick}
          onNodeHover={node => setHoveredNode(node ? node.id : null)}
          d3VelocityDecay={0.25}
          linkCanvasObjectMode={() => 'after'}
          linkCanvasObject={(link, ctx, scale) => {
            const label = link.label;
            if (!label) return;
            const start = link.source;
            const end = link.target;
            if (typeof start !== 'object' || typeof end !== 'object') return;

            const midX = (start.x + end.x) / 2;
            const midY = (start.y + end.y) / 2;

            // Orient text along the edge, but keep it upright
            let angle = Math.atan2(end.y - start.y, end.x - start.x);
            if (angle > Math.PI / 2) angle -= Math.PI;
            if (angle < -Math.PI / 2) angle += Math.PI;

            const fontSize = Math.max(7 / scale, 1.6);
            ctx.font = `700 ${fontSize}px Inter, sans-serif`;
            const text = label;
            const textW = ctx.measureText(text).width;

            ctx.save();
            ctx.translate(midX, midY);
            ctx.rotate(angle);

            // Label background pill for legibility over edges/nodes
            ctx.fillStyle = 'rgba(255,255,255,0.92)';
            const padX = 2 / scale;
            const padY = 1.5 / scale;
            ctx.beginPath();
            ctx.roundRect(-textW / 2 - padX, -fontSize / 2 - padY, textW + padX * 2, fontSize + padY * 2, 2 / scale);
            ctx.fill();

            // Label text
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#64748b';
            ctx.fillText(text, 0, 0);
            ctx.restore();
          }}
          nodeCanvasObject={(node, ctx, scale) => {
            const isHovered = hoveredNode === node.id;
            const r = isHovered ? Math.max(7, node.val * 0.7) : Math.max(5, node.val * 0.55);

            // Outer glow on hover
            if (isHovered) {
              ctx.beginPath();
              ctx.arc(node.x, node.y, r + 5, 0, 2 * Math.PI);
              ctx.fillStyle = node.color + '22';
              ctx.fill();
            }

            // Circle
            ctx.beginPath();
            ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
            ctx.fillStyle = node.color;
            ctx.fill();

            // White ring
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 1.5 / scale;
            ctx.stroke();

            // Label
            const fontSize = Math.max(10 / scale, 2);
            ctx.font = `600 ${fontSize}px Inter, sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';

            const label = node.name.length > 24 ? `${node.name.slice(0, 21)}...` : node.name;
            const textW = ctx.measureText(label).width;

            // Label bg
            ctx.fillStyle = 'rgba(255,255,255,0.88)';
            ctx.beginPath();
            ctx.roundRect(node.x - textW / 2 - 3, node.y + r + 3, textW + 6, fontSize + 4, 3);
            ctx.fill();

            // Label text
            ctx.fillStyle = '#334155';
            ctx.fillText(label, node.x, node.y + r + 5);
          }}
          nodePointerAreaPaint={(node, color, ctx) => {
            // Define the clickable hit-area for each node. Required when using a
            // custom nodeCanvasObject, otherwise clicks only register on a few nodes.
            const r = Math.max(7, node.val * 0.7) + 4;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
            ctx.fill();
          }}
        />
      )}

      {/* Empty state */}
      {graphData.nodes.length === 0 && dims.width > 0 && (
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          color: '#94a3b8', pointerEvents: 'none',
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: '#fff7ed', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            marginBottom: 12,
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2">
              <circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="9"/>
              <line x1="12" y1="15" x2="12" y2="21"/><line x1="3" y1="12" x2="9" y2="12"/>
              <line x1="15" y1="12" x2="21" y2="12"/>
            </svg>
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#64748b' }}>No graph data yet</div>
          <div style={{ fontSize: 11, marginTop: 4 }}>Ask a question to explore relationships</div>
        </div>
      )}
    </div>
  );
}
