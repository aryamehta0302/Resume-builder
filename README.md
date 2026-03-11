# 🧠 AI Resume Builder

> Build professional resumes faster with AI-powered writing, ATS analysis, and one-click PDF export.

![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/License-Not%20Specified-lightgrey)

## Overview

AI Resume Builder is a modern SaaS-style Angular app for creating, improving, and exporting resumes.
It combines a dynamic resume builder, live preview, AI writing tools, ATS/job-match analysis, and template-based PDF generation in a clean dashboard workflow.

## Key Features

- Dynamic resume builder with structured form sections
- Live resume preview while editing
- AI resume summary generation
- AI bullet point improvement and rewrite
- AI skill suggestions
- ATS score analysis with actionable feedback
- Job description match scoring
- AI cover letter generation
- Multiple resume templates
- Dark/light mode support
- Dashboard for resume management
- PDF export using `html2pdf.js`

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Angular 21, TypeScript, Angular Signals, RxJS |
| UI & Styling | Angular Material, TailwindCSS, SCSS |
| AI | OpenAI API (optional), Ollama-compatible endpoint support, local simulation fallback |
| Platform | Angular SSR, Express, JWT auth, LocalStorage persistence |
| Export | `html2pdf.js`, `jsPDF` |

## Screenshots

<!-- Replace with real screenshots -->

| Dashboard | Resume Builder | ATS Analyzer |
|---|---|---|
| `docs/screenshots/dashboard.png` | `docs/screenshots/builder.png` | `docs/screenshots/ats-analyzer.png` |

## Project Architecture

```text
src/
├─ app/
│  ├─ core/
│  │  ├─ guards/
│  │  ├─ interceptors/
│  │  ├─ models/
│  │  └─ services/
│  ├─ features/
│  │  ├─ auth/
│  │  ├─ builder/
│  │  ├─ dashboard/
│  │  ├─ ai-tools/
│  │  └─ preview/
│  └─ shared/
│     ├─ components/
│     └─ pipes/
├─ environments/
├─ main.ts
├─ main.server.ts
└─ server.ts
```

## Installation

```bash
git clone https://github.com/<your-username>/ai-resume-builder.git
cd ai-resume-builder
npm install
```

## Run Locally

```bash
# Start dev server
npm start

# Build for production
npm run build

# Run tests
npm test
```

Open `http://localhost:4200` in your browser.

## AI Configuration (OpenAI or Ollama)

Set AI values in `src/environments/environment.ts` (and `environment.prod.ts` for production):

```ts
export const environment = {
  aiApiUrl: 'https://api.openai.com/v1',
  aiApiKey: 'YOUR_API_KEY',
};
```

### Option A: OpenAI

- `aiApiUrl`: `https://api.openai.com/v1`
- `aiApiKey`: your OpenAI key

### Option B: Ollama (OpenAI-compatible endpoint)

- `aiApiUrl`: your Ollama API URL (example: `http://localhost:11434/v1`)
- `aiApiKey`: optional based on your setup

If no key is configured, the app uses local AI simulation for development.

## Deployment

### Standard Angular Build

```bash
npm run build
```

Deploy the generated browser build from `dist/` to your preferred static host.

### SSR Deployment

```bash
npm run build
npm run serve:ssr:ai-resume-builder
```

Use a Node.js host (Render, Railway, VPS, etc.) for SSR runtime.

## Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch (`feature/your-feature`)
3. Commit your changes
4. Open a pull request

For major changes, open an issue first to discuss the proposal.

## License

This repository currently has no license file.
If you plan to accept open-source contributions, add a license (commonly MIT).

## Support

If this project helped you, please ⭐ the repository and share feedback via issues.
