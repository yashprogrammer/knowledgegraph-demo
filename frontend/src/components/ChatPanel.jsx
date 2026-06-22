import React, { useState, useRef, useEffect } from 'react';
import { Send, Terminal, Sparkles, Maximize2, Minimize2, X } from 'lucide-react';
import WidgetRenderer from './WidgetRenderer';

const SUGGESTIONS = [
  { label: 'Why recommend irrigation?', prompt: 'Why recommend irrigation for Ramesh Patil?' },
  { label: 'Show graph build', prompt: 'Show how new data became a graph' },
  { label: 'Use saved graph', prompt: 'Use the saved graph for this farmer' },
  { label: 'Similar farmers', prompt: 'What do similar farmers ask about?' },
];

export default function ChatPanel({ onSearch, lastResult, expanded, onToggleExpand }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (lastResult) {
      setMessages(prev => [...prev, { type: 'ai', result: lastResult }]);
    }
  }, [lastResult]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e, overridePrompt) => {
    e?.preventDefault?.();
    const text = overridePrompt ?? query;
    if (!text.trim() || loading) return;

    setMessages(prev => [...prev, { type: 'user', text }]);
    setQuery('');
    setLoading(true);
    await onSearch(text);
    setLoading(false);
  };

  const handleSuggestion = (prompt) => {
    setQuery(prompt);
    handleSubmit(null, prompt);
  };

  const isEmpty = messages.length === 0;

  return (
    <div style={{
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: 16,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      flex: 1,
      minHeight: 0,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 16px',
        borderBottom: '1px solid #f1f5f9',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={14} style={{ color: '#f97316' }} />
          <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#94a3b8' }}>
            GraphRAG Intelligence
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={onToggleExpand}
            title={expanded ? 'Collapse' : 'Expand to main view'}
            style={{
              width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: expanded ? '#fff7ed' : '#f8fafc', border: '1px solid #e2e8f0',
              borderRadius: 8, cursor: 'pointer', color: expanded ? '#f97316' : '#64748b',
              transition: 'all 0.15s',
            }}>
            {expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
          {messages.length > 0 && (
            <button
              onClick={() => setMessages([])}
              title="Clear chat"
              style={{
                width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: '#f8fafc', border: '1px solid #e2e8f0',
                borderRadius: 8, cursor: 'pointer', color: '#94a3b8', transition: 'all 0.15s',
              }}>
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
        {isEmpty ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, textAlign: 'center', padding: 20 }}>
            <div style={{
              width: 52, height: 52, borderRadius: '50%', background: '#fff7ed',
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12,
            }}>
              <Sparkles size={22} style={{ color: '#f97316' }} />
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#475569', marginBottom: 6 }}>Ask the saved knowledge graph</div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 16, lineHeight: 1.6, maxWidth: 200 }}>
              Use a cosmetic GraphRAG flow to show how later queries reuse the graph
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
              {SUGGESTIONS.map(s => (
                <button key={s.label} onClick={() => handleSuggestion(s.prompt)} style={{
                  background: '#fff7ed', border: '1px solid #ffedd5', borderRadius: 10,
                  padding: '9px 12px', fontSize: 12, fontWeight: 600, color: '#ea580c',
                  cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center', gap: 8, transition: 'background 0.15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = '#ffedd5'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fff7ed'}
                >
                  <span style={{ fontSize: 14 }}>›</span>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              msg.type === 'user' ? (
                <div key={i} style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <div style={{
                    background: '#f97316', color: 'white', borderRadius: '14px 14px 4px 14px',
                    padding: '9px 14px', fontSize: 13, maxWidth: '80%', lineHeight: 1.5,
                  }}>
                    {msg.text}
                  </div>
                </div>
              ) : (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {/* AI explanation */}
                  <div style={{
                    background: '#fff7ed', border: '1px solid #ffedd5',
                    borderRadius: '4px 14px 14px 14px', padding: '10px 14px',
                  }}>
                    <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#f97316', marginBottom: 5 }}>
                      GRAPH RAG INSIGHT
                    </div>
                    <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.7 }}>
                      {msg.result.explanation}
                    </div>
                  </div>

                  {/* Chart widget */}
                  <WidgetRenderer widget={msg.result.widget} />

                  {/* Cypher */}
                  <div style={{ background: '#0f172a', borderRadius: 10, padding: '10px 14px' }}>
                    <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#475569', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      <Terminal size={10} /> Retrieval Cypher
                    </div>
                    <pre style={{ fontSize: 10, color: '#fb923c', fontFamily: 'SF Mono, Fira Code, monospace', margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                      {msg.result.cypher}
                    </pre>
                  </div>
                </div>
              )
            ))}

            {loading && (
              <div style={{ display: 'flex', gap: 5, padding: '8px 14px' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{
                    width: 7, height: 7, borderRadius: '50%', background: '#f97316',
                    animation: `bounce 0.8s ${i * 0.15}s infinite`,
                  }} />
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div style={{ padding: '10px 12px', borderTop: '1px solid #f1f5f9', flexShrink: 0 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Ask about irrigation, cohorts, sources..."
            style={{
              flex: 1, background: '#f8fafc', border: '1.5px solid #e2e8f0',
              borderRadius: 12, padding: '9px 14px', fontFamily: 'inherit',
              fontSize: 12, color: '#334155', outline: 'none',
              transition: 'border-color 0.15s',
            }}
            onFocus={e => e.target.style.borderColor = '#f97316'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            style={{
              width: 38, height: 38, background: '#f97316', border: 'none',
              borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', cursor: loading || !query.trim() ? 'not-allowed' : 'pointer',
              opacity: loading || !query.trim() ? 0.5 : 1, flexShrink: 0,
              boxShadow: '0 2px 8px rgba(249,115,22,0.25)', transition: 'all 0.15s',
              fontFamily: 'inherit',
            }}
          >
            <Send size={14} />
          </button>
        </form>
      </div>

      <style>{`
        @keyframes bounce { 0%, 80%, 100% { transform: scale(0); opacity: 0.3; } 40% { transform: scale(1); opacity: 1; } }
      `}</style>
    </div>
  );
}
