# StyleAI

**StyleAI** is an AI-driven virtual stylist prototype. Currently in experimental phase, testing core functionality and validating framework choices before scaling.

> ⚠️ **Note:** Major architectural changes are planned for the next phase, including migration to Convex AI agents and workflows. Some current features may be replaced or removed.

---

## 🧪 Current Phase

We are testing and validating key components:

- Convex backend (agent workflow planned)
- Azure OpenAI GPT-4 integration
- Tavily AI web search (integration planned)

---

## ✅ Implemented

- **User Input**: Photo upload + height and weight
- **LLM Output**: Extracts physical characteristics and suggests celebrity lookalike
- **Azure OpenAI**: Using GPT-4 via Azure API

---

## ⚙️ Tech Stack

- **Frontend**: React + TypeScript (Vite)
- **Styling**: Tailwind CSS
- **Auth**: Clerk
- **Backend**: Convex (DB, agents planned, workflow planned)
- **AI APIs**: Azure OpenAI (GPT-4), Tavily (planned)

---

## 🔄 In Progress

- Convex AI Agent + Workflow (about to start)
- Tavily AI integration for fashion suggestions (about to start; Firecrawl will follow later)

---

## 🚧 Upcoming

- Chain Tavily output to Firecrawl (future step)
- Expand LLM use beyond extraction to styling logic
- Define recommendation system for final stylist output

