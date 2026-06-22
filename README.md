# Wadhwani Knowledge Fabric Demo

A cosmetic stakeholder demo for explaining Knowledge Graphs and GraphRAG in the Wadhwani context.

The app demonstrates the story:

1. New data arrives from a farmer profile, chat transcript, learning module, and irrigation PDF.
2. Entities and relationships are extracted.
3. A reusable knowledge graph is built and persisted.
4. Later GraphRAG queries reuse that saved graph to explain recommendations.

## Artifacts

- `explainer/index.html`: standalone interactive HTML explainer.
- `frontend/`: React visual POC.
- `backend/`: FastAPI mock backend returning canned Wadhwani GraphRAG responses.
- `data/setup_graph.cypher`: cosmetic Memgraph seed graph for the same scenario.

## Important Scope Note

This is not production GraphRAG. It does not perform real file ingestion, vector search, LLM extraction, or Memgraph persistence. It is intentionally a visual scenario simulator for stakeholder discussion.

## Quick Start

### Backend

```bash
cd backend
python3 -m pip install -r requirements.txt
python3 main.py
```

The backend runs on `http://localhost:8000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### HTML Explainer

Open `explainer/index.html` directly in a browser, or serve the repository folder with any static file server.

## Demo Prompts

- Why recommend irrigation for Ramesh Patil?
- Show how new data became a graph
- Use the saved graph for this farmer
- What do similar farmers ask about?
