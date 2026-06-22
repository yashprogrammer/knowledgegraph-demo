import React, { useState } from 'react';
import { ArrowRight, BadgeCheck, BrainCircuit, Database, FileText, MessageSquare, Save, Users } from 'lucide-react';

const DEMO_GRAPH = {
  results: [
    { node: { name: 'Ramesh Patil', type: 'User', meta: 'Farmer profile · 2 acre cotton farm' } },
    { node: { name: 'Maharashtra', type: 'Region', meta: 'Semi-arid district context' } },
    { node: { name: 'Maharashtra Farmers', type: 'Cohort', meta: '782 similar users · high water-planning need' } },
    { node: { name: 'Cotton Crop', type: 'Crop', meta: 'Kharif season · water-sensitive stage' } },
    { node: { name: 'Irrigation Scheduling', type: 'Topic', meta: 'High intent · 84% cohort affinity' } },
    { node: { name: 'Irrigation Module', type: 'LearningModule', meta: 'Recommended next learning asset' } },
    { node: { name: 'Recommend Irrigation Module', type: 'Recommendation', meta: 'Personalized next action' } },
    { node: { name: 'Farmer Profile', type: 'Source', meta: 'Structured profile data' } },
    { node: { name: 'Chat History', type: 'Source', meta: 'Recent mentor conversations' } },
    { node: { name: 'Irrigation PDF', type: 'Source', meta: 'Uploaded advisory PDF' } },
    { node: { name: 'Irrigation Guide Chunk #42', type: 'Evidence', meta: 'Explains weekly irrigation planning' } },
  ],
  links: [
    { source: 'Ramesh Patil', target: 'Maharashtra', type: 'LOCATED_IN' },
    { source: 'Ramesh Patil', target: 'Maharashtra Farmers', type: 'BELONGS_TO' },
    { source: 'Ramesh Patil', target: 'Cotton Crop', type: 'GROWS' },
    { source: 'Maharashtra Farmers', target: 'Irrigation Scheduling', type: 'ASKED_ABOUT' },
    { source: 'Cotton Crop', target: 'Irrigation Scheduling', type: 'DEPENDS_ON' },
    { source: 'Irrigation Scheduling', target: 'Irrigation Module', type: 'SUPPORTED_BY' },
    { source: 'Irrigation Module', target: 'Recommend Irrigation Module', type: 'RECOMMENDED_MODULE' },
    { source: 'Recommend Irrigation Module', target: 'Ramesh Patil', type: 'NEXT_BEST_ACTION_FOR' },
    { source: 'Farmer Profile', target: 'Ramesh Patil', type: 'CREATED' },
    { source: 'Chat History', target: 'Irrigation Scheduling', type: 'EXTRACTED' },
    { source: 'Irrigation PDF', target: 'Irrigation Guide Chunk #42', type: 'CHUNKED_INTO' },
    { source: 'Irrigation Guide Chunk #42', target: 'Irrigation Scheduling', type: 'EVIDENCE_FOR' },
  ],
  explanation: 'Cosmetic build complete: new Wadhwani data has been converted into a reusable graph for later GraphRAG queries.',
  cypher: "MATCH (u:User {name:'Ramesh Patil'})-[*1..3]-(ctx) RETURN u, ctx;",
};

const stages = [
  {
    title: 'New Data',
    icon: FileText,
    body: 'Farmer profile, chat transcript, learning module metadata, and an irrigation PDF enter the pipeline.',
  },
  {
    title: 'Extract Entities',
    icon: BrainCircuit,
    body: 'The system identifies User, Region, Cohort, Crop, Topic, Module, Source, and Evidence nodes.',
  },
  {
    title: 'Build Graph',
    icon: Database,
    body: 'Extracted facts become typed edges such as BELONGS_TO, ASKED_ABOUT, GROWS, and EVIDENCE_FOR.',
  },
  {
    title: 'Persist Graph',
    icon: Save,
    body: 'The graph is saved as reusable context instead of being rebuilt from scratch for every query.',
  },
  {
    title: 'Query Later',
    icon: BadgeCheck,
    body: 'A later GraphRAG query walks the saved path from farmer to cohort to irrigation module.',
  },
];

const sources = [
  { name: 'Farmer Profile', icon: Users, detail: 'Ramesh Patil, Maharashtra, cotton crop, land size' },
  { name: 'Chat Transcript', icon: MessageSquare, detail: 'Questions about rainfall timing and irrigation planning' },
  { name: 'Learning Module', icon: FileText, detail: 'Wadhwani module catalog and topic taxonomy' },
  { name: 'Irrigation PDF', icon: FileText, detail: 'Uploaded advisory content split into evidence chunks' },
];

export default function AnalysisWizard({ onComplete }) {
  const [activeStage, setActiveStage] = useState(0);

  const ActiveIcon = stages[activeStage].icon;

  return (
    <div className="card" style={{ maxWidth: 980, margin: '20px auto', padding: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 18, marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 850, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--orange-500)', marginBottom: 6 }}>
            Cosmetic Build Demo
          </div>
          <h2 style={{ fontSize: 26, fontWeight: 850, marginBottom: 8 }}>Build a reusable GraphRAG knowledge graph</h2>
          <p style={{ color: 'var(--slate-500)', maxWidth: 680, lineHeight: 1.65 }}>
            This screen simulates how new Wadhwani data becomes a persisted knowledge graph that future mentor-agent queries can reuse.
          </p>
        </div>
        <button
          onClick={() => onComplete(DEMO_GRAPH)}
          style={{
            padding: '12px 14px',
            background: 'var(--orange-500)',
            color: 'white',
            border: 'none',
            borderRadius: 12,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            whiteSpace: 'nowrap',
          }}
        >
          Use Saved Graph <ArrowRight size={16} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, marginBottom: 24 }}>
        {sources.map(source => {
          const Icon = source.icon;
          return (
            <div key={source.name} style={{ border: '1px solid var(--slate-200)', borderRadius: 12, padding: 14, background: 'var(--slate-50)' }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: '#fff7ed', color: 'var(--orange-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                <Icon size={16} />
              </div>
              <div style={{ fontSize: 13, fontWeight: 850, color: 'var(--slate-800)', marginBottom: 4 }}>{source.name}</div>
              <div style={{ fontSize: 11, lineHeight: 1.5, color: 'var(--slate-500)' }}>{source.detail}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 18 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            const active = activeStage === index;
            return (
              <button
                key={stage.title}
                onClick={() => setActiveStage(index)}
                style={{
                  border: `1px solid ${active ? '#fdba74' : 'var(--slate-200)'}`,
                  background: active ? '#fff7ed' : 'white',
                  borderRadius: 12,
                  padding: 12,
                  cursor: 'pointer',
                  display: 'flex',
                  gap: 10,
                  alignItems: 'center',
                  textAlign: 'left',
                  color: active ? 'var(--orange-600)' : 'var(--slate-600)',
                  fontWeight: 850,
                  fontFamily: 'inherit',
                }}
              >
                <Icon size={16} />
                {stage.title}
              </button>
            );
          })}
        </div>

        <div style={{ border: '1px solid var(--slate-200)', borderRadius: 16, background: 'white', padding: 22, minHeight: 300 }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: '#fff7ed', color: 'var(--orange-500)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
            <ActiveIcon size={24} />
          </div>
          <h3 style={{ fontSize: 22, fontWeight: 850, marginBottom: 8 }}>{stages[activeStage].title}</h3>
          <p style={{ color: 'var(--slate-500)', lineHeight: 1.7, marginBottom: 20 }}>{stages[activeStage].body}</p>

          <div style={{ background: '#0f172a', color: '#fb923c', borderRadius: 12, padding: 14, fontFamily: 'SF Mono, Fira Code, monospace', fontSize: 11, lineHeight: 1.7 }}>
            {activeStage === 0 && "Input: Farmer Profile + Chat Transcript + Learning Module + Irrigation PDF"}
            {activeStage === 1 && "Extracted: (:User)-[:LOCATED_IN]->(:Region), (:User)-[:GROWS]->(:Crop)"}
            {activeStage === 2 && "Built: (:Cohort)-[:ASKED_ABOUT]->(:Topic)-[:SUPPORTED_BY]->(:LearningModule)"}
            {activeStage === 3 && "Saved: graph_id='wadhwani_farmer_ramesh_2026_06'"}
            {activeStage === 4 && "Later query path: Ramesh -> Maharashtra Farmers -> Irrigation Scheduling -> Irrigation Module"}
          </div>
        </div>
      </div>
    </div>
  );
}
