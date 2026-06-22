// Cosmetic Wadhwani Knowledge Fabric seed graph.
// This mirrors the demo scenario: new data builds a reusable graph for later GraphRAG queries.

CREATE (u:User {name: "Ramesh Patil", persona: "Farmer", land_size: "2 acres"});
CREATE (r:Region {name: "Maharashtra", context: "Semi-arid district"});
CREATE (c:Cohort {name: "Maharashtra Farmers", similar_users: 782});
CREATE (crop:Crop {name: "Cotton Crop", season: "Kharif"});

CREATE (t1:Topic {name: "Irrigation Scheduling", affinity: 84});
CREATE (t2:Topic {name: "Drip Irrigation", affinity: 71});
CREATE (t3:Topic {name: "Water Conservation", affinity: 68});

CREATE (m:LearningModule {name: "Irrigation Module", status: "Recommended"});
CREATE (rec:Recommendation {name: "Recommend Irrigation Module", reason: "Cohort and crop-stage fit"});
CREATE (followup:Recommendation {name: "Ask Water Source Follow-up", reason: "Clarify well/canal/rain-fed source"});

CREATE (profile:Source {name: "Farmer Profile", source_type: "Structured"});
CREATE (chat:Source {name: "Chat History", source_type: "Conversation"});
CREATE (pdf:Source {name: "Irrigation PDF", source_type: "Document"});
CREATE (chunk:Evidence {name: "Irrigation Guide Chunk #42", summary: "Weekly irrigation planning"});

CREATE (u)-[:LOCATED_IN]->(r);
CREATE (u)-[:BELONGS_TO]->(c);
CREATE (u)-[:GROWS]->(crop);
CREATE (c)-[:ASKED_ABOUT]->(t1);
CREATE (c)-[:ASKED_ABOUT]->(t2);
CREATE (c)-[:NEEDS_HELP_WITH]->(t3);
CREATE (crop)-[:DEPENDS_ON]->(t1);
CREATE (t1)-[:SUPPORTED_BY]->(m);
CREATE (m)-[:RECOMMENDED_MODULE]->(rec);
CREATE (rec)-[:NEXT_BEST_ACTION_FOR]->(u);
CREATE (t3)-[:TRIGGERS]->(followup);

CREATE (profile)-[:CREATED]->(u);
CREATE (profile)-[:EXTRACTED]->(r);
CREATE (profile)-[:EXTRACTED]->(crop);
CREATE (chat)-[:EXTRACTED]->(t1);
CREATE (pdf)-[:CHUNKED_INTO]->(chunk);
CREATE (chunk)-[:EVIDENCE_FOR]->(t1);
