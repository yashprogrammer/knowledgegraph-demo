import React, { useState } from 'react';
import axios from 'axios';
import GraphExplorer from './components/GraphExplorer';
import ChatPanel from './components/ChatPanel';
import TimelineView from './components/TimelineView';
import AnalysisWizard from './components/AnalysisWizard';
import AnalysisHistory from './components/AnalysisHistory';
import UserProfileDemo from './components/UserProfileDemo';
import { LayoutDashboard, Activity, Users, PlusCircle, FileText, Network, Save, Search, Sparkles } from 'lucide-react';
import './App.css';

// ── Seed data ──
const SEED_DATA = {
  results: [
    { node: { name: 'Ramesh Patil', type: 'User', meta: 'Farmer profile · 2 acre cotton farm' } },
    { node: { name: 'Maharashtra', type: 'Region', meta: 'Semi-arid district context' } },
    { node: { name: 'Maharashtra Farmers', type: 'Cohort', meta: '782 similar users · high water-planning need' } },
    { node: { name: 'Cotton Crop', type: 'Crop', meta: 'Kharif season · water-sensitive stage' } },
    { node: { name: 'Irrigation Scheduling', type: 'Topic', meta: 'High intent · 84% cohort affinity' } },
    { node: { name: 'Drip Irrigation', type: 'Topic', meta: 'Cost-saving method · 71% cohort affinity' } },
    { node: { name: 'Water Conservation', type: 'Topic', meta: 'Recurring regional concern' } },
    { node: { name: 'Crop Planning', type: 'Topic', meta: 'Seasonal guidance path' } },
    { node: { name: 'Irrigation Module', type: 'LearningModule', meta: 'Recommended next learning asset' } },
    { node: { name: 'Recommend Irrigation Module', type: 'Recommendation', meta: 'Personalized next action' } },
    { node: { name: 'Ask Water Source Follow-up', type: 'Recommendation', meta: 'Clarifying question for mentor agent' } },
    { node: { name: 'Farmer Profile', type: 'Source', meta: 'Structured profile data' } },
    { node: { name: 'Chat History', type: 'Source', meta: 'Recent mentor conversations' } },
    { node: { name: 'Learning Module', type: 'Source', meta: 'WEI content catalog' } },
    { node: { name: 'Field Query', type: 'Source', meta: 'Unstructured support query' } },
    { node: { name: 'Irrigation PDF', type: 'Source', meta: 'Uploaded advisory PDF' } },
    { node: { name: 'Irrigation Guide Chunk #42', type: 'Evidence', meta: 'Explains weekly irrigation planning' } },
    { node: { name: 'Crop Calendar Chunk #17', type: 'Evidence', meta: 'Cotton crop-stage water needs' } },
    { node: { name: 'Profile Ingested', type: 'Event', meta: 'Jun 2026 · New data received' } },
    { node: { name: 'Entities Extracted', type: 'Event', meta: 'Jun 2026 · Farmer, region, crop, topics' } },
    { node: { name: 'Graph Persisted', type: 'Event', meta: 'Jun 2026 · Reusable KG saved' } },
    { node: { name: 'Later Query Reused Graph', type: 'Event', meta: 'Jun 2026 · GraphRAG retrieval path' } },
  ],
  links: [
    { source: "Ramesh Patil", target: "Maharashtra", type: "LOCATED_IN" },
    { source: "Ramesh Patil", target: "Maharashtra Farmers", type: "BELONGS_TO" },
    { source: "Ramesh Patil", target: "Cotton Crop", type: "GROWS" },
    { source: "Maharashtra Farmers", target: "Irrigation Scheduling", type: "ASKED_ABOUT" },
    { source: "Maharashtra Farmers", target: "Drip Irrigation", type: "ASKED_ABOUT" },
    { source: "Maharashtra Farmers", target: "Water Conservation", type: "NEEDS_HELP_WITH" },
    { source: "Maharashtra Farmers", target: "Crop Planning", type: "NEEDS_HELP_WITH" },
    { source: "Cotton Crop", target: "Irrigation Scheduling", type: "DEPENDS_ON" },
    { source: "Irrigation Scheduling", target: "Irrigation Module", type: "SUPPORTED_BY" },
    { source: "Drip Irrigation", target: "Irrigation Module", type: "SUPPORTED_BY" },
    { source: "Irrigation Module", target: "Recommend Irrigation Module", type: "RECOMMENDED_MODULE" },
    { source: "Water Conservation", target: "Ask Water Source Follow-up", type: "TRIGGERS" },
    { source: "Farmer Profile", target: "Ramesh Patil", type: "CREATED" },
    { source: "Farmer Profile", target: "Maharashtra", type: "EXTRACTED" },
    { source: "Farmer Profile", target: "Cotton Crop", type: "EXTRACTED" },
    { source: "Chat History", target: "Irrigation Scheduling", type: "EXTRACTED" },
    { source: "Field Query", target: "Water Conservation", type: "EXTRACTED" },
    { source: "Learning Module", target: "Irrigation Module", type: "CATALOGS" },
    { source: "Irrigation PDF", target: "Irrigation Guide Chunk #42", type: "CHUNKED_INTO" },
    { source: "Learning Module", target: "Crop Calendar Chunk #17", type: "CONTAINS" },
    { source: "Irrigation Guide Chunk #42", target: "Irrigation Scheduling", type: "EVIDENCE_FOR" },
    { source: "Crop Calendar Chunk #17", target: "Cotton Crop", type: "EVIDENCE_FOR" },
    { source: "Recommend Irrigation Module", target: "Ramesh Patil", type: "NEXT_BEST_ACTION_FOR" },
    { source: "Recommend Irrigation Module", target: "Irrigation Guide Chunk #42", type: "GROUNDED_IN" },
    { source: "Profile Ingested", target: "Farmer Profile", type: "STARTED_FROM" },
    { source: "Entities Extracted", target: "Profile Ingested", type: "AFTER" },
    { source: "Graph Persisted", target: "Entities Extracted", type: "AFTER" },
    { source: "Later Query Reused Graph", target: "Graph Persisted", type: "AFTER" },
  ]
};

// ── Merge a newly extracted graph into the existing one (append, don't replace) ──
const normId = v => (v && typeof v === 'object' ? v.id ?? v.name : v);

const mergeGraphs = (base, incoming) => {
  const nodeMap = new Map();
  (base?.results || []).forEach(r => { if (r?.node?.name) nodeMap.set(r.node.name, r); });
  // Incoming nodes overwrite by name so refreshed metadata wins, but nothing is dropped
  (incoming?.results || []).forEach(r => { if (r?.node?.name) nodeMap.set(r.node.name, r); });

  const linkMap = new Map();
  const addLink = l => {
    const source = normId(l.source);
    const target = normId(l.target);
    if (!source || !target) return;
    linkMap.set(`${source}|${target}|${l.type}`, { source, target, type: l.type });
  };
  (base?.links || []).forEach(addLink);
  (incoming?.links || []).forEach(addLink);

  return { results: [...nodeMap.values()], links: [...linkMap.values()] };
};

const NAV_ITEMS = [
  { id: 'Dashboard', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
  { id: 'NewAnalysis', icon: <PlusCircle size={16} />, label: 'Build Graph' },
  { id: 'UserProfile', icon: <Users size={16} />, label: 'User Profile' },
];

export default function App() {
  const [data, setData] = useState(SEED_DATA);
  const [fullData, setFullData] = useState(SEED_DATA); // Persists the full collection
  const [lastResult, setLastResult] = useState(null);
  const [role, setRole] = useState('Mentor Agent');
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [chatExpanded, setChatExpanded] = useState(false);
  const [naturalInput, setNaturalInput] = useState('Farmer named Savita Jadhav from Maharashtra grows cotton. She asks when to irrigate after low rainfall and wants drip irrigation guidance.');
  const [extracting, setExtracting] = useState(false);
  const [extractionSummary, setExtractionSummary] = useState(null);

  const sourceCards = [
    { title: 'Farmer Profile', detail: 'Region, crop, farm size', icon: <Users size={15} /> },
    { title: 'Chat Transcript', detail: 'Water and crop questions', icon: <Activity size={15} /> },
    { title: 'Learning Module', detail: 'Irrigation content catalog', icon: <FileText size={15} /> },
    { title: 'Irrigation PDF', detail: 'Advisory chunks for grounding', icon: <FileText size={15} /> },
  ];

  const pipelineSteps = [
    { label: 'New Data', icon: <FileText size={14} /> },
    { label: 'Extract Entities', icon: <Network size={14} /> },
    { label: 'Build Graph', icon: <Network size={14} /> },
    { label: 'Persist Graph', icon: <Save size={14} /> },
    { label: 'Later Query', icon: <Search size={14} /> },
  ];

  const handleSearch = async (prompt) => {
    try {
      const full_nodes = fullData?.results || [];
      const full_links = fullData?.links || [];
      const res = await axios.post('http://localhost:8000/query', { 
        prompt, 
        role,
        full_nodes,
        full_links
      });
      setLastResult(res.data);
      setData(res.data); // Update graph view
      setActiveNav('Dashboard');
    } catch (err) {
      console.error('Search error:', err);
    }
  };

  const handleExtractNaturalLanguage = async () => {
    if (!naturalInput.trim() || extracting) return;
    setExtracting(true);
    try {
      const res = await axios.post('http://localhost:8000/analysis/extract', {
        text: naturalInput,
      });
      // Append the freshly extracted subgraph onto the existing knowledge graph
      const merged = mergeGraphs(fullData, res.data);
      setData(merged);
      setFullData(merged);
      setLastResult(res.data);
      setExtractionSummary(res.data.extraction);
      setActiveNav('Dashboard');
    } catch (err) {
      console.error('Extraction error:', err);
    }
    setExtracting(false);
  };

  const onAnalysisComplete = (newData) => {
    const merged = mergeGraphs(fullData, newData);
    setData(merged);
    setFullData(merged); // Append onto the master collection
    setLastResult(newData);
    setActiveNav('Dashboard');
  };

  return (
    <div className="app-wrapper">

      {/* ── Sidebar ── */}
      <nav className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <img src="/wei_logo.webp" alt="WEI Logo" />
          </div>
          <div className="sidebar-brand-text">
            <div className="sidebar-brand-name">Wadhwani</div>
            <div className="sidebar-brand-sub">Knowledge Fabric</div>
          </div>
        </div>

        {NAV_ITEMS.map(item => (
          <div
            key={item.id}
            className={`nav-item ${activeNav === item.id ? 'active' : ''}`}
            onClick={() => setActiveNav(item.id)}
          >
            {item.icon}
            {item.label}
          </div>
        ))}

        <div className="sidebar-footer">
          <div className="role-selector">
            <div className="role-label">Active Role</div>
            <select value={role} onChange={e => setRole(e.target.value)} className="role-select">
              <option value="Mentor Agent">Mentor Agent</option>
              <option value="Program Lead">Program Lead</option>
              <option value="Field Officer">Field Officer</option>
              <option value="Product Stakeholder">Product Stakeholder</option>
            </select>
          </div>
        </div>
      </nav>

      {/* ── Main ── */}
      <main className="main-content">

        {activeNav === 'Dashboard' && (
          <>
            {/* Left: Graph + Timeline */}
            {!chatExpanded && (
              <div className="graph-area">
                <div className="card demo-ingest-card">
                  <div className="demo-ingest-header">
                    <div>
                      <div className="demo-kicker">Cosmetic GraphRAG Scenario</div>
                      <h1>New data becomes a reusable knowledge graph.</h1>
                    </div>
                    <div className="demo-pill">Demo mode</div>
                  </div>
                  <div className="demo-source-grid">
                    {sourceCards.map(card => (
                      <div className="demo-source-card" key={card.title}>
                        <div className="demo-source-icon">{card.icon}</div>
                        <div>
                          <div className="demo-source-title">{card.title}</div>
                          <div className="demo-source-detail">{card.detail}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="demo-pipeline">
                    {pipelineSteps.map((step, index) => (
                      <div className="demo-pipeline-step" key={step.label}>
                        <div className="demo-pipeline-dot">{step.icon}</div>
                        <span>{step.label}</span>
                        {index < pipelineSteps.length - 1 && <div className="demo-pipeline-line" />}
                      </div>
                    ))}
                  </div>
                  <div className="demo-extractor">
                    <div className="demo-extractor-copy">
                      <div className="demo-kicker">Simple LLM-style extractor</div>
                      <div className="demo-extractor-title">Paste natural-language data and rebuild the graph.</div>
                      <div className="demo-extractor-sub">
                        Local demo extractor: no API key, no real LLM call. It simulates entity and relationship extraction for stakeholder storytelling.
                      </div>
                    </div>
                    <div className="demo-extractor-form">
                      <textarea
                        value={naturalInput}
                        onChange={e => setNaturalInput(e.target.value)}
                        placeholder="Example: Farmer named Savita from Maharashtra grows cotton and asks about irrigation..."
                      />
                      <button onClick={handleExtractNaturalLanguage} disabled={extracting || !naturalInput.trim()}>
                        <Sparkles size={15} />
                        {extracting ? 'Extracting...' : 'Extract & Show Graph'}
                      </button>
                    </div>
                    {extractionSummary?.entities?.length > 0 && (
                      <div className="demo-extraction-summary">
                        <span>Extracted:</span>
                        {extractionSummary.entities.slice(0, 7).map(entity => (
                          <b key={entity}>{entity}</b>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <GraphExplorer
                  data={data}
                  onNodeClick={node => handleSearch(`Tell me about ${node.id}`)}
                />
                <TimelineView 
                  data={fullData} 
                  onEventClick={(event) => handleSearch(event.name)} 
                />
              </div>
            )}

            {/* Right: Status card + Chat */}
            <div style={{
              width: chatExpanded ? '100%' : 340,
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              overflow: 'hidden',
              transition: 'width 0.3s ease',
            }}>
              {!chatExpanded && (
                <div className="card status-card">
                  <div className="card-header" style={{ padding: '12px 16px' }}>
                    <div className="card-title">
                      <span style={{ width: 6, height: 6, background: '#22c55e', borderRadius: '50%', display: 'inline-block' }} />
                      Analysis Active
                    </div>
                  </div>
                  <div style={{ padding: '8px 16px 14px' }}>
                    <div className="status-row">
                      <div className="status-dot green" />
                      <span className="status-label">Saved KG - {lastResult?.explanation ? 'Focused retrieval path' : 'Wadhwani full graph'}</span>
                    </div>
                    <div className="dashboard-guide">
                      <div><b>1.</b> Paste natural-language data to simulate LLM extraction.</div>
                      <div><b>2.</b> The graph canvas shows extracted entities and relationships.</div>
                      <div><b>3.</b> Timeline shows build and reuse milestones.</div>
                      <div><b>4.</b> Chat demonstrates later GraphRAG queries on the saved graph.</div>
                    </div>
                    {data !== fullData && (
                      <button 
                        onClick={() => { setData(fullData); setLastResult(null); }}
                        style={{
                          marginTop: 10, width: '100%', padding: '8px', background: 'var(--slate-50)',
                          border: '1px solid var(--slate-200)', borderRadius: 8, fontSize: 11,
                          fontWeight: 700, color: 'var(--slate-600)', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                        }}
                      >
                        <LayoutDashboard size={12} /> Reset to Full Graph
                      </button>
                    )}
                  </div>
                </div>
              )}

              <ChatPanel
                onSearch={handleSearch}
                lastResult={lastResult}
                expanded={chatExpanded}
                onToggleExpand={() => setChatExpanded(v => !v)}
              />
            </div>
          </>
        )}

        {activeNav === 'NewAnalysis' && (
          <div style={{ width: '100%', overflowY: 'auto' }}>
            <AnalysisWizard onComplete={onAnalysisComplete} />
          </div>
        )}

        {activeNav === 'History' && (
          <div style={{ width: '100%', overflowY: 'auto' }}>
            <AnalysisHistory onSelect={onAnalysisComplete} />
          </div>
        )}

        {activeNav === 'UserProfile' && (
          <UserProfileDemo />
        )}

        {(activeNav === 'Simulations' || activeNav === 'Settings') && (
          <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--slate-400)' }}>
            Module coming soon: {activeNav}
          </div>
        )}
      </main>
    </div>
  );
}
