import React, { useState } from 'react';
import GraphExplorer from './GraphExplorer';
import {
  Activity,
  BadgeCheck,
  BookOpen,
  BrainCircuit,
  ChevronRight,
  Database,
  FileText,
  MapPin,
  MessageSquare,
  Network,
  Quote,
  Shield,
  Sprout,
  Target,
  User,
  Users,
} from 'lucide-react';

const USER_PROFILE_SEED = {
  results: [
    { node: { name: 'Ramesh Patil', type: 'User', meta: 'Farmer · Maharashtra · Cotton crop' } },
    { node: { name: 'Maharashtra', type: 'Region', meta: 'Semi-arid regional context' } },
    { node: { name: 'Maharashtra Farmers', type: 'Cohort', meta: '782 similar users · irrigation-heavy cohort' } },
    { node: { name: 'Cotton Crop', type: 'Crop', meta: 'Kharif season · water-sensitive stage' } },
    { node: { name: 'Irrigation Scheduling', type: 'Topic', meta: '84% cohort affinity · high priority' } },
    { node: { name: 'Drip Irrigation', type: 'Topic', meta: '71% cohort affinity · cost-saving path' } },
    { node: { name: 'Water Conservation', type: 'Topic', meta: 'Recurring field query theme' } },
    { node: { name: 'Irrigation Module', type: 'LearningModule', meta: 'Recommended Wadhwani learning asset' } },
    { node: { name: 'Recommend Irrigation Module', type: 'Recommendation', meta: 'Next best action · explainable' } },
    { node: { name: 'Ask Water Source Follow-up', type: 'Recommendation', meta: 'Clarify well/canal/rain-fed source' } },
    { node: { name: 'Farmer Profile', type: 'Source', meta: 'Structured data: location, crop, land size' } },
    { node: { name: 'Chat: Water Timing', type: 'Message', meta: '"When should I water cotton if rainfall is irregular?"' } },
    { node: { name: 'Field Query: Low Rainfall', type: 'Message', meta: '"This week rain is low. Should I delay irrigation?"' } },
    { node: { name: 'Irrigation Guide Chunk #42', type: 'Evidence', meta: 'Weekly irrigation planning guidance' } },
    { node: { name: 'Crop Calendar Chunk #17', type: 'Evidence', meta: 'Cotton crop-stage water needs' } },
  ],
  links: [
    { source: 'Ramesh Patil', target: 'Maharashtra', type: 'LOCATED_IN' },
    { source: 'Ramesh Patil', target: 'Maharashtra Farmers', type: 'BELONGS_TO' },
    { source: 'Ramesh Patil', target: 'Cotton Crop', type: 'GROWS' },
    { source: 'Ramesh Patil', target: 'Chat: Water Timing', type: 'SENT_MESSAGE' },
    { source: 'Ramesh Patil', target: 'Field Query: Low Rainfall', type: 'SENT_MESSAGE' },
    { source: 'Farmer Profile', target: 'Ramesh Patil', type: 'CREATED' },
    { source: 'Farmer Profile', target: 'Maharashtra', type: 'EXTRACTED' },
    { source: 'Farmer Profile', target: 'Cotton Crop', type: 'EXTRACTED' },
    { source: 'Chat: Water Timing', target: 'Irrigation Scheduling', type: 'EXTRACTED' },
    { source: 'Field Query: Low Rainfall', target: 'Water Conservation', type: 'EXTRACTED' },
    { source: 'Maharashtra Farmers', target: 'Irrigation Scheduling', type: 'ASKED_ABOUT' },
    { source: 'Maharashtra Farmers', target: 'Drip Irrigation', type: 'ASKED_ABOUT' },
    { source: 'Maharashtra Farmers', target: 'Water Conservation', type: 'NEEDS_HELP_WITH' },
    { source: 'Cotton Crop', target: 'Irrigation Scheduling', type: 'DEPENDS_ON' },
    { source: 'Irrigation Scheduling', target: 'Irrigation Module', type: 'SUPPORTED_BY' },
    { source: 'Drip Irrigation', target: 'Irrigation Module', type: 'SUPPORTED_BY' },
    { source: 'Irrigation Guide Chunk #42', target: 'Irrigation Scheduling', type: 'EVIDENCE_FOR' },
    { source: 'Crop Calendar Chunk #17', target: 'Cotton Crop', type: 'EVIDENCE_FOR' },
    { source: 'Irrigation Module', target: 'Recommend Irrigation Module', type: 'RECOMMENDED_MODULE' },
    { source: 'Water Conservation', target: 'Ask Water Source Follow-up', type: 'TRIGGERS' },
    { source: 'Recommend Irrigation Module', target: 'Ramesh Patil', type: 'NEXT_BEST_ACTION_FOR' },
  ],
};

const TYPE_STYLES = {
  User: { color: '#3b82f6', icon: User },
  Region: { color: '#84cc16', icon: MapPin },
  Cohort: { color: '#14b8a6', icon: Users },
  Crop: { color: '#a16207', icon: Sprout },
  Topic: { color: '#10b981', icon: Target },
  LearningModule: { color: '#f59e0b', icon: BookOpen },
  Recommendation: { color: '#ef4444', icon: BadgeCheck },
  Source: { color: '#0ea5e9', icon: Database },
  Evidence: { color: '#8b5cf6', icon: FileText },
  Message: { color: '#ec4899', icon: MessageSquare },
};

const typeStyle = (type) => TYPE_STYLES[type] || { color: '#94a3b8', icon: Activity };

const auditPath = [
  'Ramesh Patil',
  'Maharashtra Farmers',
  'Irrigation Scheduling',
  'Irrigation Module',
];

const engineComparison = [
  {
    name: 'Memgraph',
    notes: [
      'Real-time graph engine with Cypher support',
      'Good fit for GraphRAG demos and streaming ingest',
      'Community is BSL; multi-tenancy is Enterprise',
    ],
  },
  {
    name: 'Neo4j',
    notes: [
      'Most mature graph ecosystem and Cypher originator',
      'Strong tooling, GraphRAG libraries, and visualization',
      'Community is GPLv3; Enterprise features are paid',
    ],
  },
];

const NODE_INTELLIGENCE = {
  User: {
    role: 'Canonical user entity',
    meaning: 'This is the central person the mentor agent is trying to support.',
    use: 'GraphRAG starts here when it needs a personalized answer.',
  },
  Region: {
    role: 'Location context',
    meaning: 'Region links the user to climate, language, crop, and local program context.',
    use: 'Used for cohorting and localized recommendations.',
  },
  Cohort: {
    role: 'Cold-start intelligence',
    meaning: 'A cohort lets the system borrow patterns from similar users before the individual has much history.',
    use: 'Used to infer likely needs such as irrigation or crop planning.',
  },
  Crop: {
    role: 'Domain entity',
    meaning: 'Crop connects the user to agronomy topics, timing, and learning modules.',
    use: 'Used to make guidance crop-specific instead of generic.',
  },
  Topic: {
    role: 'Need or intent',
    meaning: 'Topics represent what the user or cohort is asking about.',
    use: 'Used to retrieve modules, evidence chunks, and next-best actions.',
  },
  LearningModule: {
    role: 'Recommended content',
    meaning: 'A learning module is the structured asset the mentor can suggest.',
    use: 'Used as the action the AI can recommend or explain.',
  },
  Recommendation: {
    role: 'Action node',
    meaning: 'Recommendation nodes make the AI output auditable and reusable.',
    use: 'Used to show why a suggestion was made and what evidence grounded it.',
  },
  Source: {
    role: 'Data provenance',
    meaning: 'Source nodes show where a fact came from.',
    use: 'Used for debugging, governance, and trust.',
  },
  Evidence: {
    role: 'Grounding evidence',
    meaning: 'Evidence chunks are the retrievable content behind an answer.',
    use: 'Used by GraphRAG to support the final LLM response.',
  },
  Message: {
    role: 'User signal',
    meaning: 'Messages are raw user language that can be converted into graph facts.',
    use: 'Used to extract intents, topics, and source evidence.',
  },
};

const getNodeIntelligence = (node, relationshipCount) => {
  const base = NODE_INTELLIGENCE[node?.type] || {
    role: 'Graph entity',
    meaning: 'This node participates in the saved knowledge graph.',
    use: 'Used as connected context during retrieval.',
  };

  return {
    summary: base.meaning,
    facts: [
      { label: 'Node type', value: node?.type || 'Entity', tone: typeStyle(node?.type).color },
      { label: 'Graph role', value: base.role, tone: '#f97316' },
      { label: 'Connected edges', value: String(relationshipCount), tone: '#64748b' },
      { label: 'How GraphRAG uses it', value: base.use, tone: '#0ea5e9' },
    ],
  };
};

export default function UserProfileDemo() {
  const [activeNode, setActiveNode] = useState(
    USER_PROFILE_SEED.results.find(n => n.node.type === 'User').node
  );

  const handleNodeClick = (graphNode) => {
    const originalNode = USER_PROFILE_SEED.results.find(n => n.node.name === graphNode.id)?.node;
    if (originalNode) setActiveNode(originalNode);
  };

  const getConnectedNodes = (nodeName) => {
    return USER_PROFILE_SEED.links
      .filter(l => l.source === nodeName || l.target === nodeName)
      .map(l => {
        const otherName = l.source === nodeName ? l.target : l.source;
        return {
          relation: l.type,
          node: USER_PROFILE_SEED.results.find(n => n.node.name === otherName)?.node,
        };
      })
      .filter(x => x.node);
  };

  const activeStyle = typeStyle(activeNode?.type);
  const ActiveIcon = activeStyle.icon;
  const connectedNodes = activeNode ? getConnectedNodes(activeNode.name) : [];
  const nodeIntelligence = activeNode ? getNodeIntelligence(activeNode, connectedNodes.length) : null;
  const messages = activeNode
    ? connectedNodes.filter(r => r.node.type === 'Message')
    : [];

  return (
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#f8fafc' }}>
      <div style={{ flex: 1, position: 'relative', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column' }}>
        <div style={{
          position: 'absolute',
          top: 20,
          left: 20,
          zIndex: 10,
          padding: '12px 18px',
          background: 'rgba(255,255,255,0.9)',
          backdropFilter: 'blur(10px)',
          borderRadius: 12,
          boxShadow: '0 4px 20px rgba(15,23,42,0.08)',
          border: '1px solid #e2e8f0',
        }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
            <BrainCircuit size={20} color="#f97316" />
            GraphRAG Profile Intelligence
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: 12, color: '#64748b' }}>
            New data to extracted facts to saved graph to later query
          </p>
        </div>
        <GraphExplorer data={USER_PROFILE_SEED} onNodeClick={handleNodeClick} />
      </div>

      <div style={{
        width: 430,
        flexShrink: 0,
        overflowY: 'auto',
        background: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #0f766e 0%, #f97316 100%)',
          padding: '28px 24px',
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', right: -24, top: -24, opacity: 0.14, transform: 'scale(2)' }}>
            <Network size={120} />
          </div>
          <div style={{ display: 'inline-flex', padding: '5px 10px', background: 'rgba(255,255,255,0.18)', borderRadius: 999, fontSize: 10, fontWeight: 800, letterSpacing: 0.7, marginBottom: 14, border: '1px solid rgba(255,255,255,0.26)' }}>
            KNOWLEDGE FABRIC DEMO
          </div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 850 }}>
            {activeNode?.name || 'Select a Node'}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.86)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <ActiveIcon size={15} /> {activeNode?.type}
            </span>
            <span>|</span>
            <span>{activeNode?.meta}</span>
          </div>
        </div>

        <div style={{ padding: 22 }}>
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: '#94a3b8', marginBottom: 12 }}>
              Selected Node Details
            </div>
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, background: '#f8fafc', marginBottom: 10 }}>
              <div style={{ fontSize: 13, lineHeight: 1.55, color: '#475569' }}>
                {nodeIntelligence?.summary}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {nodeIntelligence?.facts.map(fact => (
                <div key={fact.label} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, background: '#f8fafc' }}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: fact.tone, textTransform: 'uppercase', marginBottom: 4 }}>
                    {fact.label}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 750, color: '#1e293b' }}>{fact.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 24, border: '1px solid #fed7aa', background: '#fff7ed', borderRadius: 12, padding: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Shield size={15} color="#ea580c" />
              <div style={{ fontSize: 11, fontWeight: 850, color: '#ea580c', textTransform: 'uppercase', letterSpacing: 0.8 }}>
                Explainable Audit Path
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              {auditPath.map((item, index) => (
                <React.Fragment key={item}>
                  <span style={{ border: '1px solid #fdba74', background: '#ffffff', borderRadius: 999, padding: '6px 9px', fontSize: 11, fontWeight: 800, color: '#9a3412' }}>
                    {item}
                  </span>
                  {index < auditPath.length - 1 && <ChevronRight size={14} color="#fb923c" />}
                </React.Fragment>
              ))}
            </div>
          </div>

          {messages.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div style={{ background: '#fdf2f8', color: '#ec4899', padding: '4px 8px', borderRadius: 6, fontSize: 10, fontWeight: 850, letterSpacing: 0.5, border: '1px solid #fbcfe8' }}>
                  SOURCE EVIDENCE
                </div>
                <div style={{ height: 1, flex: 1, background: 'linear-gradient(90deg, #fbcfe8, transparent)' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {messages.map((m, idx) => (
                  <div key={idx} style={{
                    background: '#ffffff',
                    border: '1px solid #fbcfe8',
                    borderRadius: '0px 14px 14px 14px',
                    padding: 14,
                    boxShadow: '0 4px 12px rgba(236,72,153,0.05)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
                      <Quote size={13} color="#d946ef" />
                      <div style={{ fontSize: 10, fontWeight: 800, color: '#d946ef', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        {m.node.name}
                      </div>
                    </div>
                    <div style={{ fontSize: 13, color: '#831843', fontStyle: 'italic', lineHeight: 1.55 }}>
                      {m.node.meta}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: '#94a3b8', marginBottom: 12 }}>
              Known Relationships
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {activeNode && connectedNodes.map((rel, idx) => {
                const relStyle = typeStyle(rel.node?.type);
                const RelIcon = relStyle.icon;
                return (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '11px 13px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    boxShadow: '0 2px 4px rgba(15,23,42,0.03)',
                    cursor: 'pointer',
                  }}
                  onClick={() => setActiveNode(rel.node)}
                  title={`Show details for ${rel.node?.name}`}
                  >
                    <div style={{ width: 31, height: 31, borderRadius: '50%', background: `${relStyle.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: relStyle.color }}>
                      <RelIcon size={15} />
                    </div>
                    <div style={{ marginLeft: 11, flex: 1 }}>
                      <div style={{ fontSize: 10, fontWeight: 800, color: '#94a3b8', marginBottom: 2 }}>
                        {rel.relation.replace(/_/g, ' ')}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 750, color: '#334155' }}>
                        {rel.node?.name}
                      </div>
                    </div>
                    <ChevronRight size={15} color="#cbd5e1" />
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: '#94a3b8', marginBottom: 12 }}>
              Memgraph vs Neo4j Decision Lens
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
              {engineComparison.map(engine => (
                <div key={engine.name} style={{ border: '1px solid #e2e8f0', borderRadius: 12, padding: 13, background: '#f8fafc' }}>
                  <div style={{ fontSize: 13, fontWeight: 850, color: '#0f172a', marginBottom: 7 }}>{engine.name}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {engine.notes.map(note => (
                      <div key={note} style={{ display: 'flex', gap: 7, fontSize: 11, lineHeight: 1.45, color: '#475569' }}>
                        <span style={{ color: '#f97316', fontWeight: 900 }}>-</span>
                        <span>{note}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
