from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import os
import re
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Wadhwani Knowledge Fabric")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MEMGRAPH_HOST = os.getenv("MEMGRAPH_HOST", "localhost")
MEMGRAPH_PORT = int(os.getenv("MEMGRAPH_PORT", "7687"))

memgraph = None
try:
    from gqlalchemy import Memgraph
    memgraph = Memgraph(host=MEMGRAPH_HOST, port=MEMGRAPH_PORT)
except Exception:
    pass


class QueryRequest(BaseModel):
    prompt: str
    role: str = "general"
    full_nodes: list = [] # Full node objects from collection
    full_links: list = [] # Full link objects from collection


class ExtractRequest(BaseModel):
    text: str


@app.get("/")
def read_root():
    return {"message": "Wadhwani Knowledge Fabric API"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "database": "mock_mode" if not memgraph else "connected"}


# ── Mock Data Router ─────────────────────────────────────────────────────────

WADHWANI_RESULTS = [
    {"node": {"name": "Ramesh Patil", "type": "User", "meta": "Farmer profile · 2 acre cotton farm"}},
    {"node": {"name": "Maharashtra", "type": "Region", "meta": "Semi-arid district context"}},
    {"node": {"name": "Maharashtra Farmers", "type": "Cohort", "meta": "782 similar users · high water-planning need"}},
    {"node": {"name": "Cotton Crop", "type": "Crop", "meta": "Kharif season · water-sensitive stage"}},
    {"node": {"name": "Irrigation Scheduling", "type": "Topic", "meta": "High intent · 84% cohort affinity"}},
    {"node": {"name": "Drip Irrigation", "type": "Topic", "meta": "Cost-saving method · 71% cohort affinity"}},
    {"node": {"name": "Water Conservation", "type": "Topic", "meta": "Recurring regional concern"}},
    {"node": {"name": "Crop Planning", "type": "Topic", "meta": "Seasonal guidance path"}},
    {"node": {"name": "Irrigation Module", "type": "LearningModule", "meta": "Recommended next learning asset"}},
    {"node": {"name": "Recommend Irrigation Module", "type": "Recommendation", "meta": "Personalized next action"}},
    {"node": {"name": "Ask Water Source Follow-up", "type": "Recommendation", "meta": "Clarifying question for mentor agent"}},
    {"node": {"name": "Farmer Profile", "type": "Source", "meta": "Structured profile data"}},
    {"node": {"name": "Chat History", "type": "Source", "meta": "Recent mentor conversations"}},
    {"node": {"name": "Learning Module", "type": "Source", "meta": "WEI content catalog"}},
    {"node": {"name": "Field Query", "type": "Source", "meta": "Unstructured support query"}},
    {"node": {"name": "Irrigation PDF", "type": "Source", "meta": "Uploaded advisory PDF"}},
    {"node": {"name": "Irrigation Guide Chunk #42", "type": "Evidence", "meta": "Explains weekly irrigation planning"}},
    {"node": {"name": "Crop Calendar Chunk #17", "type": "Evidence", "meta": "Cotton crop-stage water needs"}},
    {"node": {"name": "Profile Ingested", "type": "Event", "meta": "Jun 2026 · New data received"}},
    {"node": {"name": "Entities Extracted", "type": "Event", "meta": "Jun 2026 · Farmer, region, crop, topics"}},
    {"node": {"name": "Graph Persisted", "type": "Event", "meta": "Jun 2026 · Reusable KG saved"}},
    {"node": {"name": "Later Query Reused Graph", "type": "Event", "meta": "Jun 2026 · GraphRAG retrieval path"}},
]

WADHWANI_LINKS = [
    {"source": "Ramesh Patil", "target": "Maharashtra", "type": "LOCATED_IN"},
    {"source": "Ramesh Patil", "target": "Maharashtra Farmers", "type": "BELONGS_TO"},
    {"source": "Ramesh Patil", "target": "Cotton Crop", "type": "GROWS"},
    {"source": "Maharashtra Farmers", "target": "Irrigation Scheduling", "type": "ASKED_ABOUT"},
    {"source": "Maharashtra Farmers", "target": "Drip Irrigation", "type": "ASKED_ABOUT"},
    {"source": "Maharashtra Farmers", "target": "Water Conservation", "type": "NEEDS_HELP_WITH"},
    {"source": "Maharashtra Farmers", "target": "Crop Planning", "type": "NEEDS_HELP_WITH"},
    {"source": "Cotton Crop", "target": "Irrigation Scheduling", "type": "DEPENDS_ON"},
    {"source": "Irrigation Scheduling", "target": "Irrigation Module", "type": "SUPPORTED_BY"},
    {"source": "Drip Irrigation", "target": "Irrigation Module", "type": "SUPPORTED_BY"},
    {"source": "Irrigation Module", "target": "Recommend Irrigation Module", "type": "RECOMMENDED_MODULE"},
    {"source": "Water Conservation", "target": "Ask Water Source Follow-up", "type": "TRIGGERS"},
    {"source": "Farmer Profile", "target": "Ramesh Patil", "type": "CREATED"},
    {"source": "Farmer Profile", "target": "Maharashtra", "type": "EXTRACTED"},
    {"source": "Farmer Profile", "target": "Cotton Crop", "type": "EXTRACTED"},
    {"source": "Chat History", "target": "Irrigation Scheduling", "type": "EXTRACTED"},
    {"source": "Field Query", "target": "Water Conservation", "type": "EXTRACTED"},
    {"source": "Learning Module", "target": "Irrigation Module", "type": "CATALOGS"},
    {"source": "Irrigation PDF", "target": "Irrigation Guide Chunk #42", "type": "CHUNKED_INTO"},
    {"source": "Learning Module", "target": "Crop Calendar Chunk #17", "type": "CONTAINS"},
    {"source": "Irrigation Guide Chunk #42", "target": "Irrigation Scheduling", "type": "EVIDENCE_FOR"},
    {"source": "Crop Calendar Chunk #17", "target": "Cotton Crop", "type": "EVIDENCE_FOR"},
    {"source": "Recommend Irrigation Module", "target": "Ramesh Patil", "type": "NEXT_BEST_ACTION_FOR"},
    {"source": "Recommend Irrigation Module", "target": "Irrigation Guide Chunk #42", "type": "GROUNDED_IN"},
    {"source": "Profile Ingested", "target": "Farmer Profile", "type": "STARTED_FROM"},
    {"source": "Entities Extracted", "target": "Profile Ingested", "type": "AFTER"},
    {"source": "Graph Persisted", "target": "Entities Extracted", "type": "AFTER"},
    {"source": "Later Query Reused Graph", "target": "Graph Persisted", "type": "AFTER"},
]

TOPIC_AFFINITY_WIDGET = {
    "type": "market_share_bars",
    "title": "Cohort Topic Affinity",
    "data": [
        {"product": "Irrigation Scheduling", "company": "Maharashtra Farmers", "share": 84, "color": "#10b981"},
        {"product": "Drip Irrigation", "company": "Maharashtra Farmers", "share": 71, "color": "#14b8a6"},
        {"product": "Water Conservation", "company": "Maharashtra Farmers", "share": 68, "color": "#0ea5e9"},
        {"product": "Crop Planning", "company": "Maharashtra Farmers", "share": 54, "color": "#f59e0b"},
    ],
}

MOCK_GRAPH = {
    "default": {
        "results": WADHWANI_RESULTS,
        "links": WADHWANI_LINKS,
        "cypher": "MATCH (u:User {name: 'Ramesh Patil'})-[*1..3]-(context) RETURN u, context;",
        "explanation": "Using the previously built Wadhwani knowledge graph. The graph links Ramesh Patil to his region, cohort, crop, source evidence, and recommended learning module.",
        "widget": TOPIC_AFFINITY_WIDGET,
    },
    "irrigation": {
        "results": [r for r in WADHWANI_RESULTS if r["node"]["name"] in [
            "Ramesh Patil", "Maharashtra Farmers", "Cotton Crop", "Irrigation Scheduling",
            "Irrigation Module", "Recommend Irrigation Module", "Irrigation Guide Chunk #42",
        ]],
        "links": [l for l in WADHWANI_LINKS if l["source"] in [
            "Ramesh Patil", "Maharashtra Farmers", "Cotton Crop", "Irrigation Scheduling",
            "Irrigation Module", "Recommend Irrigation Module",
        ] or l["target"] in ["Irrigation Guide Chunk #42", "Ramesh Patil"]],
        "cypher": "MATCH p=(u:User {name:'Ramesh Patil'})-[:BELONGS_TO|GROWS|ASKED_ABOUT|DEPENDS_ON|SUPPORTED_BY|RECOMMENDED_MODULE*1..4]-(m:LearningModule) RETURN p;",
        "explanation": "The saved graph explains the irrigation recommendation through an auditable path: Ramesh Patil belongs to Maharashtra Farmers, that cohort frequently asks about Irrigation Scheduling, his Cotton Crop depends on water planning, and the Irrigation Module is grounded by Irrigation Guide Chunk #42.",
        "widget": TOPIC_AFFINITY_WIDGET,
    },
    "build": {
        "results": [r for r in WADHWANI_RESULTS if r["node"]["name"] in [
            "Farmer Profile", "Chat History", "Learning Module", "Irrigation PDF",
            "Ramesh Patil", "Maharashtra", "Cotton Crop", "Irrigation Scheduling",
            "Irrigation Guide Chunk #42", "Profile Ingested", "Entities Extracted", "Graph Persisted",
        ]],
        "links": [l for l in WADHWANI_LINKS if l["source"] in [
            "Farmer Profile", "Chat History", "Learning Module", "Irrigation PDF",
            "Profile Ingested", "Entities Extracted", "Graph Persisted",
        ]],
        "cypher": "MERGE (u:User {name:'Ramesh Patil'}) MERGE (r:Region {name:'Maharashtra'}) MERGE (u)-[:LOCATED_IN]->(r) MERGE (u)-[:GROWS]->(:Crop {name:'Cotton Crop'});",
        "explanation": "This is the build phase. New sources are parsed, entities are extracted, relationships are created, and the resulting knowledge graph is persisted so later queries do not start from zero.",
    },
    "saved": {
        "results": [r for r in WADHWANI_RESULTS if r["node"]["name"] in [
            "Ramesh Patil", "Maharashtra", "Maharashtra Farmers", "Irrigation Scheduling",
            "Irrigation Guide Chunk #42", "Recommend Irrigation Module", "Graph Persisted",
            "Later Query Reused Graph",
        ]],
        "links": [l for l in WADHWANI_LINKS if l["source"] in [
            "Ramesh Patil", "Maharashtra Farmers", "Irrigation Guide Chunk #42",
            "Recommend Irrigation Module", "Later Query Reused Graph",
        ] or l["target"] in ["Graph Persisted", "Ramesh Patil"]],
        "cypher": "MATCH (saved:Event {name:'Graph Persisted'})<-[:AFTER]-(q:Event {name:'Later Query Reused Graph'}) MATCH path=(u:User {name:'Ramesh Patil'})-[*1..3]-(ctx) RETURN saved, q, path;",
        "explanation": "This later query is reusing the graph that was already built from profile, chat, module, and PDF data. Vector search can find a seed chunk, then the graph expands to user, cohort, topic, and evidence.",
        "widget": TOPIC_AFFINITY_WIDGET,
    },
    "cohort": {
        "results": [r for r in WADHWANI_RESULTS if r["node"]["name"] in [
            "Ramesh Patil", "Maharashtra Farmers", "Irrigation Scheduling",
            "Drip Irrigation", "Water Conservation", "Crop Planning",
        ]],
        "links": [l for l in WADHWANI_LINKS if l["source"] in ["Ramesh Patil", "Maharashtra Farmers"]],
        "cypher": "MATCH (u:User {name:'Ramesh Patil'})-[:BELONGS_TO]->(c:Cohort)-[r:ASKED_ABOUT|NEEDS_HELP_WITH]->(topic:Topic) RETURN c, r, topic ORDER BY topic.affinity DESC;",
        "explanation": "The cohort view shows cold-start personalization. Even before Ramesh has many interactions, the graph borrows structure from similar Maharashtra farmers and surfaces irrigation, drip irrigation, water conservation, and crop planning.",
        "widget": TOPIC_AFFINITY_WIDGET,
    }
}

def pick_mock(prompt: str) -> dict:
    p = prompt.lower()
    if "new data" in p or "became a graph" in p or "build" in p or "extract" in p:
        return MOCK_GRAPH["build"]
    if "saved graph" in p or "later" in p or "reuse" in p or "reused" in p:
        return MOCK_GRAPH["saved"]
    if "similar" in p or "cohort" in p or "farmers ask" in p:
        return MOCK_GRAPH["cohort"]
    if "irrigation" in p or "recommend" in p:
        return MOCK_GRAPH["irrigation"]
    return MOCK_GRAPH["default"]


# ── Intelligence Discovery & Analysis ─────────────────────────────────────────

COLLECTIONS = {}

@app.post("/analysis/discover")
async def discover_entities(request: dict):
    return {
        "suggestions": {
            "users": ["Ramesh Patil"],
            "regions": ["Maharashtra"],
            "cohorts": ["Maharashtra Farmers"],
            "topics": ["Irrigation Scheduling", "Drip Irrigation", "Water Conservation"],
            "modules": ["Irrigation Module"],
            "sources": ["Farmer Profile", "Chat History", "Learning Module", "Irrigation PDF"],
        }
    }


def _node(name: str, node_type: str, meta: str) -> dict:
    return {"node": {"name": name, "type": node_type, "meta": meta}}


def _add_node(nodes_by_name: dict, name: str, node_type: str, meta: str):
    if name not in nodes_by_name:
        nodes_by_name[name] = _node(name, node_type, meta)


def _extract_name(text: str) -> str:
    patterns = [
        r"(?:farmer|learner|user)\s+(?:named|called)\s+([A-Za-z][A-Za-z ]{2,40}?)(?:\s+from|\s+in|\s+who|\s+with|,|\.|$)",
        r"([A-Za-z][A-Za-z]+(?:\s+[A-Za-z][A-Za-z]+){1,2})\s+is\s+(?:a\s+)?(?:farmer|learner|entrepreneur|student)",
        r"(?:my name is|i am)\s+([A-Za-z][A-Za-z]+(?:\s+[A-Za-z][A-Za-z]+){0,2})",
    ]
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            candidate = " ".join(match.group(1).split())
            stop_words = {"from", "in", "who", "with", "and", "the"}
            clean = " ".join(part for part in candidate.split() if part.lower() not in stop_words)
            if clean:
                return clean.title()
    return "Ramesh Patil"


def _first_keyword(text_lower: str, options: list, default: str) -> str:
    for option in options:
        if re.search(rf"\b{re.escape(option.lower())}\b", text_lower):
            return option
    return default


def _extract_topics(text_lower: str) -> list:
    topic_rules = [
        ("Irrigation Scheduling", ["irrigation", "water", "rainfall", "rain", "watering"]),
        ("Drip Irrigation", ["drip"]),
        ("Water Conservation", ["conservation", "save water", "low rainfall", "drought"]),
        ("Crop Planning", ["crop planning", "sowing", "season", "calendar", "stage"]),
        ("Pest Management", ["pest", "disease", "insect"]),
        ("Soil Nutrition", ["soil", "fertilizer", "fertiliser", "nutrient"]),
        ("Market Linkage", ["market", "price", "sell", "buyer", "mandi"]),
    ]
    topics = []
    for topic, keywords in topic_rules:
        if any(keyword in text_lower for keyword in keywords):
            topics.append(topic)
    return topics or ["Irrigation Scheduling"]


@app.post("/analysis/extract")
async def extract_natural_language(request: ExtractRequest):
    text = request.text.strip()
    text_lower = text.lower()
    if not text:
        text = "Farmer named Ramesh Patil from Maharashtra grows cotton and asks about irrigation scheduling."
        text_lower = text.lower()

    regions = [
        "Maharashtra", "Gujarat", "Karnataka", "Bihar", "Odisha", "Rajasthan",
        "Punjab", "Tamil Nadu", "Telangana", "Andhra Pradesh", "Uttar Pradesh",
        "Madhya Pradesh",
    ]
    crops = ["cotton", "rice", "paddy", "wheat", "soybean", "sugarcane", "maize", "onion"]

    user_name = _extract_name(text)
    region = _first_keyword(text_lower, regions, "Maharashtra")
    crop_raw = _first_keyword(text_lower, crops, "cotton")
    crop = "Rice Crop" if crop_raw == "paddy" else f"{crop_raw.title()} Crop"
    cohort = f"{region} Farmers"
    topics = _extract_topics(text_lower)
    primary_topic = topics[0]
    module = primary_topic.replace("Scheduling", "").strip() + " Module"
    recommendation = f"Recommend {module}"
    followup = "Ask Water Source Follow-up" if "water" in text_lower or "irrigation" in text_lower else "Ask Context Follow-up"
    evidence = "Natural Language Note Chunk #1"

    nodes_by_name = {}
    links = []

    def add_link(source: str, target: str, rel_type: str):
        links.append({"source": source, "target": target, "type": rel_type})

    _add_node(nodes_by_name, user_name, "User", f"Extracted from natural-language note · {crop}")
    _add_node(nodes_by_name, region, "Region", "Detected location signal")
    _add_node(nodes_by_name, cohort, "Cohort", "Generated cohort from extracted region")
    _add_node(nodes_by_name, crop, "Crop", "Detected crop signal")
    _add_node(nodes_by_name, "Natural Language Note", "Source", "User-provided free text")
    _add_node(nodes_by_name, "LLM Extractor", "Source", "Local LLM-style extraction simulator")
    _add_node(nodes_by_name, evidence, "Evidence", text[:120] + ("..." if len(text) > 120 else ""))
    _add_node(nodes_by_name, module, "LearningModule", f"Module selected from primary topic: {primary_topic}")
    _add_node(nodes_by_name, recommendation, "Recommendation", "Generated next best action from extracted graph")
    _add_node(nodes_by_name, followup, "Recommendation", "Generated clarifying follow-up")
    _add_node(nodes_by_name, "Natural Language Ingested", "Event", "Now · Free text received")
    _add_node(nodes_by_name, "Entities Extracted", "Event", "Now · Local extractor found entities")
    _add_node(nodes_by_name, "Graph Persisted", "Event", "Now · Demo graph updated")

    for topic in topics:
        _add_node(nodes_by_name, topic, "Topic", "Extracted topic from natural-language data")

    add_link(user_name, region, "LOCATED_IN")
    add_link(user_name, cohort, "BELONGS_TO")
    add_link(user_name, crop, "GROWS")
    add_link("Natural Language Note", user_name, "MENTIONS")
    add_link("Natural Language Note", evidence, "CHUNKED_INTO")
    add_link("LLM Extractor", "Natural Language Note", "PROCESSED")
    add_link(evidence, primary_topic, "EVIDENCE_FOR")
    add_link(crop, primary_topic, "DEPENDS_ON")
    add_link(primary_topic, module, "SUPPORTED_BY")
    add_link(module, recommendation, "RECOMMENDED_MODULE")
    add_link(recommendation, user_name, "NEXT_BEST_ACTION_FOR")
    add_link(primary_topic, followup, "TRIGGERS")

    for topic in topics:
        add_link(cohort, topic, "ASKED_ABOUT" if topic != "Water Conservation" else "NEEDS_HELP_WITH")

    add_link("Natural Language Ingested", "Natural Language Note", "STARTED_FROM")
    add_link("Entities Extracted", "Natural Language Ingested", "AFTER")
    add_link("Graph Persisted", "Entities Extracted", "AFTER")

    entities = [
        user_name,
        region,
        cohort,
        crop,
        *topics,
        module,
        recommendation,
    ]

    return {
        "results": list(nodes_by_name.values()),
        "links": links,
        "explanation": f"LLM-style extraction complete. Built a demo graph with {len(nodes_by_name)} entities from the natural-language note and persisted it for later GraphRAG queries.",
        "cypher": "MERGE (u:User {name:$user}) MERGE (c:Cohort {name:$cohort}) MERGE (u)-[:BELONGS_TO]->(c) MERGE (topic:Topic {name:$topic});",
        "extraction": {
            "entities": entities,
            "relationships": [f"{l['source']} -[{l['type']}]-> {l['target']}" for l in links[:10]],
        },
    }


@app.post("/analysis/generate")
async def generate_full_graph(request: dict):
    # (previous generation logic)
    biz = request.get("business", "PrimarySubject")
    comps = request.get("competitors", []); markets = request.get("markets", []); prods = request.get("products", [])
    depts = request.get("departments", []); people = request.get("people", []); events = request.get("events", [])
    nodes = [{"name": biz, "type": "Company", "meta": "Primary Subject"}]
    for item in comps:   nodes.append({"name": item, "type": "Competitor", "meta": "Major Rival"})
    for item in markets: nodes.append({"name": item, "type": "Market",     "meta": "Target Segment"})
    for item in prods:   nodes.append({"name": item, "type": "Product",    "meta": "Core Offering"})
    for item in depts:   nodes.append({"name": item, "type": "Department", "meta": "Internal Org"})
    for item in people:  nodes.append({"name": item, "type": "Person",     "meta": "Influence Leader"})
    for item in events:  nodes.append({"name": item, "type": "Event",      "meta": "Market Milestone"})
    links = []
    for c in comps: links.append({"source": biz, "target": c, "type": "COMPETES_WITH"})
    for m in markets: links.append({"source": biz, "target": m, "type": "OPERATES_IN"})
    for p in prods: links.append({"source": biz, "target": p, "type": "OFFERS"})
    for d in depts: links.append({"source": biz, "target": d, "type": "HAS_DEPT"})
    for pe in people: links.append({"source": pe, "target": biz, "type": "EMPLOYS"})
    for ev in events: 
        links.append({"source": ev, "target": biz, "type": "IMPACTED"})
        if markets: links.append({"source": ev, "target": markets[0], "type": "REFLECTS"})
        if comps: links.append({"source": ev, "target": comps[0], "type": "AFFECTS"})
    return {"results": [{"node": n} for n in nodes], "links": links, "explanation": "Generated collection.", "cypher": "MATCH (n) RETURN n"}

@app.post("/analysis/save")
async def save_collection(request: dict):
    name = request.get("name", f"Analysis {len(COLLECTIONS) + 1}")
    data = request.get("data")
    COLLECTIONS[name] = {"id": len(COLLECTIONS) + 1, "name": name, "date": "Apr 11, 2026", "data": data}
    return {"status": "saved", "name": name}

@app.get("/analysis/list")
async def list_collections():
    return {"collections": list(COLLECTIONS.values())}


@app.post("/query")
async def process_query(request: QueryRequest):
    prompt = request.prompt
    prompt_lower = prompt.lower()
    full_nodes = request.full_nodes
    full_links = request.full_links

    demo_prompt = any(token in prompt_lower for token in [
        "why recommend",
        "new data",
        "became a graph",
        "build",
        "saved graph",
        "later",
        "reuse",
        "reused",
        "similar",
        "cohort",
        "farmers ask",
    ])

    if demo_prompt and not prompt_lower.startswith("tell me about"):
        mock = pick_mock(prompt)
        return {
            "prompt": request.prompt,
            "role": request.role,
            "cypher": mock.get("cypher"),
            "results": mock.get("results"),
            "links": mock.get("links", []),
            "explanation": mock.get("explanation"),
            "widget": mock.get("widget"),
        }
    
    matched_node = None
    # 1. Deterministic search for the exact node in the provided collection
    for res in full_nodes:
        n = res.get("node", {})
        name = n.get("name", "")
        if name.lower() in prompt_lower or (len(prompt.split()) <= 3 and name.lower() == prompt_lower):
            matched_node = n
            break

    if matched_node:
        m_name = matched_node["name"]
        # 2. Find ACTUAL neighbors from the full_links provided
        relevant_links = []
        neighbor_names = set()
        
        for l in full_links:
            if l["source"] == m_name:
                relevant_links.append(l)
                neighbor_names.add(l["target"])
            elif l["target"] == m_name:
                relevant_links.append(l)
                neighbor_names.add(l["source"])
        
        # 3. Retrieve actual neighbor node objects (ensures correct types/colors)
        result_nodes = [matched_node]
        for n_name in neighbor_names:
            node_obj = next((rn["node"] for rn in full_nodes if rn["node"]["name"] == n_name), None)
            if node_obj:
                result_nodes.append(node_obj)

        return {
            "prompt": request.prompt,
            "role": request.role,
            "results": [{"node": n} for n in result_nodes],
            "links": relevant_links,
            "explanation": f"Using the saved Wadhwani knowledge graph, focused on **{m_name}**. Mapped {len(relevant_links)} direct relationships that can explain recommendations or expand retrieval context.",
            "cypher": f"MATCH (n {{name: '{m_name}'}})-[r]-(m) RETURN n, r, m;"
        }

    # Universal Fallback
    mock = pick_mock(request.prompt)
    return {
        "prompt": request.prompt, "role": request.role, "cypher": mock.get("cypher"), "results": mock.get("results"), "links": mock.get("links", []), "explanation": mock.get("explanation"), "widget": mock.get("widget")
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
