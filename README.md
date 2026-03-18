# FinTech Resilience Command Center

> **Interactive Disaster Recovery planning, simulation, and monitoring tool for fintech architects and operations teams.**
>
> Based on: Battula, S.T. (2025). *Designing Resilient Fintech Systems: Building Disaster Recovery and Business Continuity into Scalable Web Applications.* IRJMETS, 7(3), 8003–8015. DOI: 10.56726/IRJMETS70245

---

## Features

| Tab | Description |
|-----|-------------|
| 📊 Resilience Dashboard | Live KPI cards (Resilience Score, Systems Online, Active Incidents, MTTR), Impact Assessment (Table 1), Strategy Implementation chart (Table 2), System Health Grid |
| 💥 Failure Simulator | 8 injectable failure scenarios, animated SVG architecture diagram, recovery timeline with 5 phases, real-time incident log |
| 🔄 Recovery Planner | Interactive Tiered Recovery Framework (Tiers 1-3) with RTO/RPO sliders, readiness gauges, gap analysis radar chart, auto-generated BIA table |
| 🏗️ Pattern Analyzer | Microservices / Event-Driven / Multi-Region pattern cards (Table 3), requirements-based recommender with confidence score, grouped complexity vs. regulatory bar chart |
| 📋 BCP Planner | Communication templates per incident type, escalation path flowcharts, 8 runbooks with 5-step decision trees, compliance tracker for EBA/FSB/OCC/PCI DSS/Basel with donut chart |

---

## Tech Stack

- **React 18** — functional components + hooks only
- **Tailwind CSS 3** — all styling
- **Recharts 2** — bar, radar, and pie/donut charts
- **Vite 5** — development and production build
- No backend, no localStorage, no external API calls

---

## Getting Started

### Prerequisites

Node.js 18+ (LTS recommended)

### Run Locally

```bash
# Clone / download
git clone https://github.com/<your-username>/fintech-resilience-command-center.git
cd fintech-resilience-command-center

# Install dependencies
npm install

# Start dev server
npm run dev
# → http://localhost:5173
```

### Build for Production

```bash
npm run build
# Output in ./dist
```

---

## Deploy to GitHub Pages

```bash
npm install -D gh-pages

# Add to package.json scripts:
# "deploy": "gh-pages -d dist"

# Add to vite.config.js:
# base: '/fintech-resilience-command-center/',

npm run build && npm run deploy
```

---

## Project Structure

```
fintech-resilience-command-center/
├── src/
│   ├── App.jsx        ← Complete single-file React app (all 5 tabs)
│   ├── main.jsx       ← React entry point
│   └── index.css      ← Tailwind directives + CSS animations
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── .gitignore
```

---

## Paper Reference

```bibtex
@article{battula2025resilient,
  author    = {Battula, Sai Teja},
  title     = {Designing Resilient Fintech Systems: Building Disaster Recovery
               and Business Continuity into Scalable Web Applications},
  journal   = {International Research Journal of Modernization in Engineering
               Technology and Science (IRJMETS)},
  volume    = {7},
  number    = {3},
  pages     = {8003--8015},
  year      = {2025},
  doi       = {10.56726/IRJMETS70245}
}
```

---

## License

MIT — free to use for academic, research, or commercial purposes with attribution.
