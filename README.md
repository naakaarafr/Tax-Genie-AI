# 🛡️ TaxGenie: Tactical Tax Optimization Engine

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Ollama](https://img.shields.io/badge/AI-Ollama-white?style=for-the-badge&logo=ollama&logoColor=black)](https://ollama.ai/)
[![TailwindCSS](https://img.shields.io/badge/Styling-TailwindCSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

> **STATUS**: STABLE // **VERSION**: 1.0.4 // **ENCRYPTION**: AES-256-GCM
> 
> *A high-density, cyberpunk-themed tax advisory system that merges deterministic Indian Tax Law logic with advanced RAG-based LLM orchestration.*

---

## 🛰️ System Architecture

TaxGenie is built on a "Tactical Hybrid" architecture, separating core legal math from generative advisory.

```mermaid
graph TD
    User((Operative)) -->|React App| UI[Tactical Terminal Interface]
    UI -->|JWT Auth| API[FastAPI Gateway]
    
    subgraph "The Intelligence Core"
        API -->|Extraction| Agent[LLM Orchestrator]
        Agent -->|RAG| VectorDB[(FAISS Knowledge Base)]
        Agent -->|Memory| History[(SQLite Chat History)]
    end
    
    subgraph "The Calculation Matrix"
        Agent -->|Profile| Calculator[Deterministic Tax Engine]
        Calculator -->|Regime Comparison| Recommendations[Advisory Generator]
    end
    
    API -->|Persistence| DB[(PostgreSQL/SQLite)]
    VectorDB --- Data[Tax Loopholes & Sections]
```

---

## ⚡ Core Modules

### 1. **Neural Extraction Engine**
The system uses `llama3` via Ollama to transform natural language user input into structured tax profiles. It captures:
- **Income Details**: Gross salary, Basic, HRA.
- **Deductions**: 80C, 80D, 24B (Home Loans).
- **Business Logic**: Automatically detects "Presumptive Taxation" vs "Actual Expense" tracking for business owners.

### 2. **RAG (Retrieval Augmented Generation)**
TaxGenie doesn't just "guess" tax laws. It retrieves raw legal context from a vectorized database containing:
- **Income Tax Act Sections** (80C, 10(13A), etc.)
- **Exemption Limits** for FY 2024-25.
- **Legal Loopholes**: Strategies used by high-net-worth individuals to minimize liability.

### 3. **Deterministic Math Core**
While the chat is AI-driven, the **calculations are 100% deterministic**. We compare Old vs New Regimes using precise mathematical models, ensuring accuracy where LLMs typically struggle.

---

## 🖥️ Tactical Interface (UI)

The frontend is a "Tactical Terminal" designed for high-density information display:
- **Glassmorphism Panels**: Modern, semi-transparent UI.
- **Neon Green Accents**: High contrast for rapid data scanning.
- **Adaptive Sidebars**: Live profile tracking and real-time tax saving progress bars.

---

## 🛠️ Setup Instructions

### Backend Protocol (Python 3.11+)
1. **Initialize Virtual Environment**:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows: .\venv\Scripts\activate
   ```
2. **Install Dependencies**:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. **Configure Environment**:
   Create a `.env` in the root:
   ```env
   SECRET_KEY=your_tactical_key
   DATABASE_URL=sqlite+aiosqlite:///./taxgenie.db
   OLLAMA_URL=http://localhost:11434/api/chat
   OLLAMA_MODEL=llama3
   ```
4. **Launch Database**:
   ```bash
   python init_db.py
   ```
5. **Execute Engine**:
   ```bash
   uvicorn backend.main:app --reload
   ```

### Frontend Protocol (Node.js 18+)
1. **Install Modules**:
   ```bash
   cd frontend
   npm install
   ```
2. **Launch Terminal**:
   ```bash
   npm run dev
   ```

---

## 📊 Data Flow Matrix

| Stage | Process | Component |
| :--- | :--- | :--- |
| **Ingestion** | Natural Language Processing | Ollama (Llama 3) |
| **Analysis** | Deterministic Calculation | Python Tax Engine |
| **Validation** | Indian Tax Code Compliance | RAG Engine (FAISS) |
| **Output** | Cyberpunk Advisory UI | React + Tailwind |

---

## 📁 Project Structure

```text
├── backend/
│   ├── core/           # Security, Database Config, Prompts
│   ├── models/         # SQLAlchemy DB Models (User, Profile, Chat)
│   ├── routers/        # FastAPI Endpoint Routes (Auth, Tax, Chat)
│   ├── schemas/        # Pydantic Validation Schemas
│   ├── services/       # Logic Layer (Agent, RAG, Tax Calculator)
│   └── data/           # Vectorized Tax Knowledge Base
├── frontend/
│   ├── src/
│   │   ├── components/ # Atomic UI Elements (Neon Buttons, Sidebars)
│   │   ├── services/   # API Handlers (Axios)
│   │   ├── store/      # State Management (Zustand)
│   │   └── pages/      # View Layers (Login, Signup, Terminal)
└── README.md
```

---

## 🛡️ Security Clearance
- **Authentication**: Stateful JWT sessions with automatic token refresh.
- **Privacy**: All conversation history is encrypted and stored locally in `taxgenie.db`.
- **Integrity**: Math core is decoupled from LLM hallucinations to prevent tax errors.

---

*TaxGenie is intended for advisory purposes only. Consult a human CA for final filings.*

---

## 🦈 Pull Shark badge contribution guidelines
If you are looking to earn your **Pull Shark** badge by contributing to this repository, follow these steps:
1. **Fork** this repository.
2. **Clone** your fork to your local system.
3. Create a branch: `git checkout -b feature/your-feature-name`.
4. Make clear, documented improvements to the frontend terminal UI, the backend API, or the tax engine.
5. Create a Pull Request (PR) describing your changes clearly.
6. Once merged, you'll receive the Pull Shark badge!

---

## 👥 Pair Extraordinaire badge guidelines
If you are looking to earn your **Pair Extraordinaire** badge, you need to merge a pull request containing a commit with a co-author. Here is how you can write a commit message to include a co-author:
```text
Commit message description

Co-authored-by: Co-author Name <coauthor-email@users.noreply.github.com>
```
Once this pull request is merged, both the author and the co-author will receive the badge!


