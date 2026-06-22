import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, LineChart, Line, CartesianGrid, ReferenceLine, Legend
} from 'recharts';

const card = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: 12,
  padding: '14px 16px',
  marginTop: 10,
};

const title = {
  fontSize: 11,
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.07em',
  color: '#94a3b8',
  marginBottom: 12,
};

// ── Horizontal market-share bar chart ─────────────────────────────────────────
export function MarketShareBars({ widget }) {
  return (
    <div style={card}>
      <div style={title}>{widget.title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {widget.data.map(d => (
          <div key={d.product}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#334155' }}>{d.product}</span>
              <span style={{ fontSize: 11, color: '#64748b' }}>{d.company} · <b style={{ color: d.color }}>{d.share}%</b></span>
            </div>
            <div style={{ height: 8, background: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${d.share}%`, background: d.color, borderRadius: 4, transition: 'width 0.8s ease' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Revenue breakdown bar chart ────────────────────────────────────────────────
export function RevenueBreakdown({ widget }) {
  return (
    <div style={card}>
      <div style={title}>{widget.title}</div>
      <ResponsiveContainer width="100%" height={140}>
        <BarChart data={widget.data} margin={{ top: 0, right: 4, bottom: 0, left: -20 }}>
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <Tooltip
            formatter={(val, name) => [name === 'revenue' ? `$${val}M` : `+${val}%`, name === 'revenue' ? 'ARR' : 'Growth']}
            contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid #e2e8f0' }}
          />
          <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
            {widget.data.map(d => <Cell key={d.name} fill={d.color} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
        {widget.data.map(d => (
          <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
            <span style={{ fontSize: 10, color: '#64748b' }}>{d.name}: <b style={{ color: '#334155' }}>+{d.growth}% YoY</b></span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── ARR comparison bar chart ───────────────────────────────────────────────────
export function ArrComparison({ widget }) {
  return (
    <div style={card}>
      <div style={title}>{widget.title}</div>
      <ResponsiveContainer width="100%" height={120}>
        <BarChart data={widget.data} layout="vertical" margin={{ top: 0, right: 30, bottom: 0, left: 0 }}>
          <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}M`} />
          <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} width={90} axisLine={false} tickLine={false} />
          <Tooltip formatter={v => [`$${v}M`, 'ARR']} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
          <Bar dataKey="arr" radius={[0, 4, 4, 0]}>
            {widget.data.map(d => <Cell key={d.name} fill={d.color} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Market opportunity bubble summary ─────────────────────────────────────────
export function MarketOpportunity({ widget }) {
  return (
    <div style={card}>
      <div style={title}>{widget.title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {widget.data.map(d => (
          <div key={d.market} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: `conic-gradient(#f97316 ${d.tc_share * 3.6}deg, #f1f5f9 0deg)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 9, fontWeight: 700, color: '#f97316', flexShrink: 0,
            }}>
              {d.tc_share}%
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>{d.market}</span>
                <span style={{ fontSize: 10, color: '#22c55e', fontWeight: 700 }}>CAGR {d.cagr}%</span>
              </div>
              <span style={{ fontSize: 10, color: '#94a3b8' }}>TAM ${d.tam}B · current share: {d.tc_share}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Timeline events line chart ─────────────────────────────────────────────────
export function TimelineEvents({ widget }) {
  const colored = widget.data.map(d => ({
    ...d,
    fill: d.impact === 'positive' ? '#22c55e' : d.impact === 'negative' ? '#ef4444' : '#94a3b8',
  }));

  return (
    <div style={card}>
      <div style={title}>{widget.title}</div>
      <ResponsiveContainer width="100%" height={130}>
        <LineChart data={colored} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <ReferenceLine y={0} stroke="#e2e8f0" />
          <Tooltip
            content={({ active, payload }) => active && payload?.length ? (
              <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 12px', fontSize: 11 }}>
                <div style={{ fontWeight: 700, color: '#334155' }}>{payload[0].payload.event}</div>
                <div style={{ color: payload[0].value >= 0 ? '#22c55e' : '#ef4444' }}>{payload[0].value >= 0 ? '+' : ''}{payload[0].value}%</div>
              </div>
            ) : null}
          />
          <Line type="monotone" dataKey="value" stroke="#f97316" strokeWidth={2} dot={(props) => {
            const { cx, cy, payload } = props;
            return <circle key={payload.month} cx={cx} cy={cy} r={4} fill={payload.fill} stroke="white" strokeWidth={2} />;
          }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Widget router ──────────────────────────────────────────────────────────────
export default function WidgetRenderer({ widget }) {
  if (!widget) return null;
  switch (widget.type) {
    case 'market_share_bars':  return <MarketShareBars widget={widget} />;
    case 'revenue_breakdown':  return <RevenueBreakdown widget={widget} />;
    case 'arr_comparison':     return <ArrComparison widget={widget} />;
    case 'market_opportunity': return <MarketOpportunity widget={widget} />;
    case 'timeline_events':    return <TimelineEvents widget={widget} />;
    default: return null;
  }
}
