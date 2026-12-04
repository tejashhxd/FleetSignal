# FleetSignal — Emerging Defect Intelligence (Prototype)

> **Concept Proposal:** Built for the Maruti Suzuki Innovation Challenge (Nurture — IIM Calcutta Innovation Park).  
> **Data Honesty Notice:** Uses public-style complaint narratives and clearly labelled synthetic cohort metadata (software revisions, production windows, component batches, exposure denominators). Not an official Maruti Suzuki product.

## Architecture
- **Backend (`backend/`):** Python 3 + Flask + SQLAlchemy (SQLite) + `scikit-learn` (TF-IDF + char n-gram multilingual symptom normaliser & controlled automotive vocabulary) + `scipy.stats` (Fisher's exact test, exposure-adjusted rate lift, temporal change-point detection, Bayesian evidence scoring).
- **Frontend (`frontend/`):** React + TypeScript + Vite + Tailwind CSS.

## Quick Start

### 1. Start the Backend API (port 5000)
```powershell
cd backend
python app.py
```

### 2. Start the Frontend UI (port 5173)
```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.
