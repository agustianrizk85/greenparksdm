# SDM & Legal Frontend — Legal-Permit War Room

React + TypeScript (Vite) dashboard for the Greenpark **SDM & Legal** department,
in the shared Greenpark executive theme (navy header, finance panels/tables/pills/
modals). It is a full CRUD app over the legal-permit data: a **CEO War Room**
dashboard plus editable registers for projects, units, BPN/PBG process, PKS bank,
documents, risks, bottlenecks, escalations, evidence and daily/weekly logs.

Data comes from the Go backend (`backend/sdm`). Login-gated; **admin** can
create/edit/delete, **viewer** is read-only.

## Architecture

```
src/
  main.tsx · App.tsx        auth gating → data load → header + sidebar + routed views
  api/client.ts             fetch wrapper (bearer token, generic CRUD)
  auth/AuthContext.tsx      login session
  lib/schema.ts             field schemas, constants, nav, helpers (rupiah/fdate/tone)
  components/               Login · Icon · ui (Badge/Donut/Modal/Panel) ·
                            Dashboard · CollectionView · RecordForm · ProjectDetail
  styles.css                shared executive theme
```

## Run

```bash
cd frontend/sdm
npm install
npm run dev    # Vite dev server (default port 5178)
```

Start the backend first (`cd backend/sdm && go run ./cmd/server`, default
`http://localhost:8087`). Demo: **admin / admin123** · **viewer / viewer123**.

| Variable        | Default                  | Description                               |
| --------------- | ------------------------ | ----------------------------------------- |
| `VITE_PORT`     | `5178`                   | Dev/preview port (empty = dynamic)        |
| `VITE_API_BASE` | `http://localhost:8087`  | Backend base URL (empty in prod → `/api`) |

## Build

```bash
npm run typecheck
npm run build   # tsc && vite build → dist/
```
