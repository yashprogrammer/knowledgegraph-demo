import React from 'react';
import { Clock, ChevronRight, Calendar } from 'lucide-react';

export default function TimelineView({ data, onEventClick }) {
  // Extract events from the graph data
  const events = data?.results
    ?.filter(res => res.node?.type === 'Event')
    ?.map(res => ({
      name: res.node.name,
      // Use meta for date if available, otherwise fallback
      date: res.node.meta?.split(' · ')[0] || '2024',
      type: 'Strategic',
      dot: '#64748b', // Default event slate color
      dotBg: '#f8fafc'
    })) || [];

  return (
    <div className="card" style={{ overflow: 'hidden', flexShrink: 0 }}>
      {/* Header */}
      <div className="card-header">
        <div className="card-title">
          <Clock size={13} />
          {events.length > 0 ? 'Collection Timeline' : 'Timeline'}
        </div>
        <div style={{ fontSize: 10, color: 'var(--slate-400)', fontWeight: 600 }}>
          {events.length} Milestones
        </div>
      </div>

      <div className="timeline-container" style={{ minHeight: 120 }}>
        {events.length === 0 ? (
          <div style={{ 
            height: '100%', display: 'flex', flexDirection: 'column', 
            alignItems: 'center', justifyContent: 'center', color: 'var(--slate-400)',
            opacity: 0.6
          }}>
            <Calendar size={24} style={{ marginBottom: 8 }} />
            <div style={{ fontSize: 11, fontWeight: 600 }}>No events in this collection</div>
          </div>
        ) : (
          <div className="timeline-track">
            {events.map((event, idx) => (
              <div 
                className="timeline-item" 
                key={event.name + idx}
                onClick={() => onEventClick?.(event)}
              >
                {/* Dot */}
                <div
                  className="timeline-dot-wrap"
                  style={{ background: event.dotBg, border: `1.5px solid ${event.dot}22` }}
                >
                  <div className="timeline-dot" style={{ background: event.dot }} />
                </div>

                {/* Text */}
                <div className="timeline-date">{event.date}</div>
                <div className="timeline-name">{event.name}</div>
                <div className="timeline-type" style={{ color: event.dot }}>Strategic Impact</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
