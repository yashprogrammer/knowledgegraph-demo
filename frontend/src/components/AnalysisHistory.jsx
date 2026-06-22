import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { History, Calendar, Search, ArrowRight, Database } from 'lucide-react';

export default function AnalysisHistory({ onSelect }) {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get('http://localhost:8000/analysis/list');
        setCollections(res.data.collections);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--slate-400)' }}>Loading history...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
        <History size={20} color="var(--orange-500)" />
        <h2 style={{ fontSize: 20, fontWeight: 800 }}>Intelligence History</h2>
      </div>

      {collections.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: 'center' }}>
          <Database size={40} color="var(--slate-200)" style={{ margin: '0 auto 16px' }} />
          <div style={{ fontWeight: 700, color: 'var(--slate-400)' }}>No saved analyses yet</div>
          <p style={{ fontSize: 13, color: 'var(--slate-400)', marginTop: 8 }}>
            Start a new session to build your first knowledge graph collection.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {collections.map(c => (
            <div key={c.id} className="card" style={{ padding: '20px', cursor: 'pointer', transition: 'border-color 0.2s' }}
                 onClick={() => onSelect(c.data)}
                 onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--orange-400)'}
                 onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--slate-200)'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', color: 'var(--orange-500)' }}>Collection #{c.id}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--slate-400)' }}>
                  <Calendar size={12} /> {c.date}
                </div>
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12, color: 'var(--slate-800)' }}>{c.name}</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--slate-500)' }}>{c.data.results.length} Entities mapped</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--orange-500)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  Open Result <ArrowRight size={14} />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
